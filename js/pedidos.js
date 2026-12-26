// Los pedidos guardados: un número correlativo, los datos de la ficha y la foto de referencia.
// Con la web publicada van a la planilla de Google (js/conexion.js) y queda una copia en el navegador de quien pidió.
// Abriendo los archivos en la compu quedan solo en el navegador, en IndexedDB, la base de datos que trae cada uno.
const Pedidos = (() => {
  const ESTADOS = ['Nuevo', 'Hablando', 'Tejiendo', 'Entregado'];
  const enLinea = !!PLANILLA && location.protocol === 'https:';
  let db = null,
    resuelto = false;
  const listo = new Promise((ok) => {
    const fin = (base) => {
      db = base;
      resuelto = true;
      ok(!!base);
    };
    try {
      const abrir = indexedDB.open('punto-bajo', 1);
      abrir.onupgradeneeded = () => {
        abrir.result.createObjectStore('pedidos', { keyPath: 'id' });
        abrir.result.createObjectStore('contador');
      };
      abrir.onsuccess = () => fin(abrir.result);
      abrir.onerror = () => fin(null); // sin permiso para guardar: la ficha queda como muestra
    } catch {
      fin(null);
    }
  });

  // Hace algo con la base y espera a que quede escrito
  const usar = (cajones, modo, hacer) =>
    new Promise((ok, mal) => {
      const t = db.transaction(cajones, modo);
      let salida;
      hacer(t, (v) => {
        salida = v;
      });
      t.oncomplete = () => ok(salida);
      t.onerror = t.onabort = () => mal(t.error);
    });
  const leer = (cajon, pedir) =>
    usar(cajon, 'readonly', (t, dar) => {
      const r = pedir(t.objectStore(cajon));
      r.onsuccess = () => dar(r.result);
    });

  // Avisa a las páginas abiertas, también en otras pestañas, que algo cambió
  const oyentes = new Set(),
    avisar = () => oyentes.forEach((f) => f());
  let canal = null;
  try {
    canal = new BroadcastChannel('punto-bajo');
    canal.onmessage = avisar;
  } catch {
    /* solo esta pestaña */
  }
  const cambio = (x) => {
    avisar();
    canal?.postMessage('cambio');
    return x;
  };
  const mirarCon = (buscar, ver, error) => {
    let vivo = true;
    const f = () =>
      buscar()
        .then((x) => vivo && ver(x))
        .catch(() => vivo && error());
    oyentes.add(f);
    f();
    return () => {
      vivo = false;
      oyentes.delete(f);
    };
  };

  // Las fotos del celular pesan mucho: se guardan de hasta 1600 px
  async function achicar(archivo) {
    const m = await createImageBitmap(archivo),
      k = Math.min(1, 1600 / Math.max(m.width, m.height));
    const c = Object.assign(document.createElement('canvas'), {
        width: Math.round(m.width * k),
        height: Math.round(m.height * k),
      }),
      x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(m, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  }

  // Manda el pedido a la planilla. Va como texto simple porque Google no acepta otro tipo desde una página de afuera.
  async function mandar(envio) {
    const corte = new AbortController(),
      reloj = setTimeout(() => corte.abort(), 60000);
    try {
      const r = await (
        await fetch(PLANILLA, { method: 'POST', body: JSON.stringify(envio), signal: corte.signal })
      ).json();
      if (!r.ok) throw new Error(r.error);
      return r;
    } finally {
      clearTimeout(reloj);
    }
  }

  // Si algo falla y se vuelve a intentar lo mismo, viaja con el mismo código, para que no quede anotado dos veces
  let intento = null;
  async function guardarEnLinea(datos, archivo) {
    const clave = JSON.stringify(datos) + (archivo ? archivo.name + archivo.size : '');
    if (!intento || intento.clave !== clave)
      intento = { clave, codigo: Date.now().toString(36) + Math.random().toString(36).slice(2) };
    let foto = null;
    if (archivo)
      try {
        foto = await achicar(archivo);
      } catch {
        /* el pedido va igual y avisa que falta la foto */
      }
    const { numero, faltaFoto } = await mandar({
      intento: intento.codigo,
      datos,
      foto,
      quiereFoto: !!archivo,
    });
    intento = null;
    // La copia en el navegador es un extra: si no se puede, el pedido ya llegó
    if (db)
      await usar('pedidos', 'readwrite', (t) =>
        t
          .objectStore('pedidos')
          .put({
            ...datos,
            id: numero,
            n: +numero,
            numero,
            fecha: new Date().toISOString(),
            estado: ESTADOS[0],
            foto,
            faltaFoto,
          })
      ).then(cambio, () => {});
    return { numero, faltaFoto };
  }

  async function guardar(datos, archivo) {
    if (enLinea) return guardarEnLinea(datos, archivo);
    let foto = null;
    if (archivo)
      try {
        foto = await achicar(archivo);
      } catch {
        /* el pedido se guarda igual y avisa que falta la foto */
      }
    const faltaFoto = !!archivo && !foto;
    // El número se toma en la misma operación que guarda, para que dos pedidos nunca se lleven el mismo
    const numero = await usar(['contador', 'pedidos'], 'readwrite', (t, dar) => {
      const r = t.objectStore('contador').get('ultimo');
      r.onsuccess = () => {
        const n = (r.result || 0) + 1,
          id = String(n).padStart(4, '0');
        t.objectStore('contador').put(n, 'ultimo');
        t.objectStore('pedidos').add({
          ...datos,
          id,
          n,
          numero: id,
          fecha: new Date().toISOString(),
          estado: ESTADOS[0],
          foto,
          faltaFoto,
        });
        dar(id);
      };
    });
    return cambio({ numero, faltaFoto });
  }

  return {
    ESTADOS,
    listo,
    guardar,
    enLinea,
    get puede() {
      return !!db;
    },
    get recibe() {
      return enLinea || !!db;
    },
    get resuelto() {
      return resuelto;
    },
    proximo: async () => ((await leer('contador', (c) => c.get('ultimo'))) || 0) + 1,
    mirarTodos: (ver, error) =>
      mirarCon(
        async () => (await leer('pedidos', (c) => c.getAll())).sort((a, b) => b.n - a.n),
        ver,
        error
      ),
    mirar: (id, ver, error) => mirarCon(() => leer('pedidos', (c) => c.get(id)), ver, error),
    marcar: (id, estado) =>
      usar('pedidos', 'readwrite', (t) => {
        const c = t.objectStore('pedidos'),
          r = c.get(id);
        r.onsuccess = () => c.put({ ...r.result, estado });
      }).then(cambio),
    borrar: (id) =>
      usar('pedidos', 'readwrite', (t) => t.objectStore('pedidos').delete(id)).then(cambio),
  };
})();
