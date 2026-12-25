// Los pedidos guardados: un número correlativo, los datos de la ficha y la foto de referencia.
// Se guardan en IndexedDB, la base de datos que trae cada navegador: no salen de la compu de quien la usa.
const Pedidos = (() => {
  const ESTADOS = ['Nuevo', 'Hablando', 'Tejiendo', 'Entregado'];
  let db = null, resuelto = false;
  const listo = new Promise((ok) => {
    const fin = (base) => { db = base; resuelto = true; ok(!!base); };
    try {
      const abrir = indexedDB.open('punto-bajo', 1);
      abrir.onupgradeneeded = () => { abrir.result.createObjectStore('pedidos', { keyPath: 'id' }); abrir.result.createObjectStore('contador'); };
      abrir.onsuccess = () => fin(abrir.result);
      abrir.onerror = () => fin(null); // sin permiso para guardar: la ficha queda como muestra
    } catch { fin(null); }
  });

  // Hace algo con la base y espera a que quede escrito
  const usar = (cajones, modo, hacer) => new Promise((ok, mal) => {
    const t = db.transaction(cajones, modo); let salida;
    hacer(t, (v) => { salida = v; });
    t.oncomplete = () => ok(salida); t.onerror = t.onabort = () => mal(t.error);
  });
  const leer = (cajon, pedir) => usar(cajon, 'readonly', (t, dar) => { const r = pedir(t.objectStore(cajon)); r.onsuccess = () => dar(r.result); });

  // Avisa a las páginas abiertas, también en otras pestañas, que algo cambió
  const oyentes = new Set(), avisar = () => oyentes.forEach((f) => f());
  let canal = null; try { canal = new BroadcastChannel('punto-bajo'); canal.onmessage = avisar; } catch { /* solo esta pestaña */ }
  const cambio = (x) => { avisar(); canal?.postMessage('cambio'); return x; };
  const mirarCon = (buscar, ver, error) => {
    let vivo = true; const f = () => buscar().then((x) => vivo && ver(x)).catch(() => vivo && error());
    oyentes.add(f); f(); return () => { vivo = false; oyentes.delete(f); };
  };

  // Las fotos del celular pesan mucho: se guardan de hasta 1600 px
  async function achicar(archivo) {
    const m = await createImageBitmap(archivo), k = Math.min(1, 1600 / Math.max(m.width, m.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(m.width * k), height: Math.round(m.height * k) }), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  }

  async function guardar(datos, archivo) {
    let foto = null; if (archivo) try { foto = await achicar(archivo); } catch { /* el pedido se guarda igual y avisa que falta la foto */ }
    const faltaFoto = !!archivo && !foto;
    // El número se toma en la misma operación que guarda, para que dos pedidos nunca se lleven el mismo
    const numero = await usar(['contador', 'pedidos'], 'readwrite', (t, dar) => {
      const r = t.objectStore('contador').get('ultimo');
      r.onsuccess = () => {
        const n = (r.result || 0) + 1, id = String(n).padStart(4, '0');
        t.objectStore('contador').put(n, 'ultimo');
        t.objectStore('pedidos').add({ ...datos, id, n, numero: id, fecha: new Date().toISOString(), estado: ESTADOS[0], foto, faltaFoto });
        dar(id);
      };
    });
    return cambio({ numero, faltaFoto });
  }

  return {
    ESTADOS, listo, guardar,
    get puede() { return !!db; }, get resuelto() { return resuelto; },
    proximo: async () => ((await leer('contador', (c) => c.get('ultimo'))) || 0) + 1,
    mirarTodos: (ver, error) => mirarCon(async () => (await leer('pedidos', (c) => c.getAll())).sort((a, b) => b.n - a.n), ver, error),
    mirar: (id, ver, error) => mirarCon(() => leer('pedidos', (c) => c.get(id)), ver, error),
    marcar: (id, estado) => usar('pedidos', 'readwrite', (t) => { const c = t.objectStore('pedidos'), r = c.get(id); r.onsuccess = () => c.put({ ...r.result, estado }); }).then(cambio),
    borrar: (id) => usar('pedidos', 'readwrite', (t) => t.objectStore('pedidos').delete(id)).then(cambio)
  };
})();
