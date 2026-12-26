// El panel de pedidos: la lista (#pedidos) y cada pedido (#pedido-0001). Todo lo que escribió la gente se muestra como texto.
const Panel = (() => {
  const texto = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const fecha = (iso) => {
    const d = new Date(iso);
    return isNaN(d)
      ? ''
      : d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' });
  };
  const fotoSuya = (d) => (/^data:image\/jpeg;base64,[\w+/=]+$/.test(d.foto || '') ? d.foto : '');
  const foto = (d) =>
    fotoSuya(d) || (/^[\w-]+$/.test(d.fotoPieza || '') ? `img/${d.fotoPieza}.jpg` : '');
  const plural = {
    Nuevo: 'Nuevos',
    Hablando: 'Hablando',
    Tejiendo: 'Tejiendo',
    Entregado: 'Entregados',
  };
  // Con la planilla, el estado lo lleva punto bajo y acá no se ve: es nuevo lo de la última semana
  const esNuevo = (d) =>
    Pedidos.enLinea ? Date.now() - new Date(d.fecha) < 7 * 864e5 : d.estado === 'Nuevo';
  let filtro = 'Todos';

  const lista = (cabeza) => `
    <section class="pedidos">
      ${cabeza}
      <div class="intro">
        <h1>${palabra('mis pedidos')}</h1>
        <p>${
          Pedidos.enLinea
            ? 'Los pedidos que hiciste desde este navegador. Primero, los de la última semana.'
            : 'Los pedidos guardados en este navegador. Primero, los nuevos.'
        }</p>
      </div>
      <div class="filtros" role="group" aria-label="Ver por estado" hidden></div>
      <p class="estado-panel" role="status">Buscando tus pedidos.</p>
      <div class="tandas"></div>
    </section>
  `;
  const detalle = (cabeza, id) => `
    <section class="ficha pedido">
      ${cabeza}
      <h1 class="oculto">Pedido ${texto(id)}</h1>
      <p class="estado-panel" role="status">Buscando el pedido.</p>
      <div class="mesa" hidden></div>
      <footer>
        <a class="sigue" href="#pedidos">Volver a Mis Pedidos</a>
      </footer>
    </section>
  `;

  // Empieza a leer cuando la base está abierta, y deja de mirar al salir de la página
  function conectar(raiz, abrir) {
    const cartel = raiz.querySelector('.estado-panel');
    let cortar = () => {},
      vivo = true;
    const decir = (t) => {
      cartel.textContent = t;
      cartel.hidden = !t;
    };
    const error = () => {
      if (vivo) decir('No se pudieron leer los pedidos. Recargá la página para seguir.');
    };
    Pedidos.listo.then((si) => {
      if (!vivo) return;
      if (!si)
        return decir(
          'Este navegador no deja guardar pedidos. Probá con otro, o fuera del modo incógnito.'
        );
      cortar = abrir(error, decir);
    });
    return () => {
      vivo = false;
      cortar();
    };
  }

  function activarLista(raiz) {
    const grupos = raiz.querySelector('.tandas'),
      filtros = raiz.querySelector('.filtros');
    let docs = [];
    const pintar = (decir) => {
      const cuenta = (e) => docs.filter((d) => d.estado === e).length;
      if (filtro !== 'Todos' && !cuenta(filtro)) filtro = 'Todos';
      const foco = document.activeElement?.dataset?.filtro;
      filtros.hidden = !docs.length || Pedidos.enLinea;
      filtros.innerHTML = ['Todos', ...Pedidos.ESTADOS.filter(cuenta)]
        .map(
          (e) => `
            <button type="button" data-filtro="${e}" aria-pressed="${e === filtro}">
              ${plural[e] || e} <span>${e === 'Todos' ? docs.length : cuenta(e)}</span>
            </button>
          `
        )
        .join('');
      if (foco) filtros.querySelector(`[data-filtro="${foco}"]`)?.focus();
      const enlace = document.activeElement?.closest?.('.hojas a')?.getAttribute('href');
      const hoja = (d) => `
        <li>
          <a href="#pedido-${texto(d.id)}">
            ${foto(d) ? `<img src="${foto(d)}" alt="">` : '<i></i>'}
            <b class="numero">${texto(d.numero)}</b>
            <span class="quien"><strong>${texto(d.nombre)}</strong>${texto(d.pieza)}${d.tipo ? `, ${texto(d.tipo)}` : ''}</span>
            <time>${fecha(d.fecha)}</time>
            ${Pedidos.enLinea ? '' : `<em${d.estado === 'Nuevo' ? ' class="nuevo"' : ''}>${texto(d.estado)}</em>`}
          </a>
        </li>
      `;
      const grupo = (titulo, suyos) =>
        suyos.length
          ? `
            ${titulo ? `<h2>${titulo}</h2>` : ''}
            <ul class="hojas${Pedidos.enLinea ? ' sin-estado' : ''}">
              ${suyos.map(hoja).join('')}
            </ul>
          `
          : '';
      grupos.innerHTML =
        filtro === 'Todos'
          ? grupo('Nuevos', docs.filter(esNuevo)) +
            grupo(
              'Pedidos',
              docs.filter((d) => !esNuevo(d))
            )
          : grupo(
              '',
              docs.filter((d) => d.estado === filtro)
            );
      if (enlace) grupos.querySelector(`a[href="${CSS.escape(enlace)}"]`)?.focus();
      decir(docs.length ? '' : 'Todavía no hay pedidos. Cuando se cierre uno, aparece acá.');
    };
    let decirUltimo = () => {};
    filtros.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) {
        filtro = b.dataset.filtro;
        pintar(decirUltimo);
      }
    });
    return conectar(raiz, (error, decir) => {
      decirUltimo = decir;
      return Pedidos.mirarTodos((todos) => {
        docs = todos;
        pintar(decir);
      }, error);
    });
  }

  function activarDetalle(raiz, id) {
    const mesa = raiz.querySelector('.mesa');
    let armado = null,
      borrando = false;
    const marcarEstado = (e) =>
      mesa.querySelectorAll('[name=estado]').forEach((r) => {
        r.checked = r.value === e;
      });
    const armar = (d) => {
      const ig = /^@([\w.]{1,30})$/.exec((d.contacto || '').trim()),
        wa = /^\+[\d\s()-]{9,20}$/.test((d.contacto || '').trim());
      const link = ig
        ? `https://www.instagram.com/${ig[1]}/`
        : wa
          ? `https://wa.me/${d.contacto.replace(/\D/g, '')}`
          : '';
      const fila = (t, v) =>
        v
          ? `
            <div class="renglon">
              <span>${t}</span>
              <b>${v}</b>
            </div>
          `
          : '';
      const suya = fotoSuya(d),
        modelo = /^[\w-]+$/.test(d.fotoPieza || '') ? d.fotoPieza : '';
      const figura = (src, t) => `
        <figure>
          <img src="${src}" alt="${t}">
          <figcaption>${t}</figcaption>
        </figure>
      `;
      mesa.innerHTML = `
        <div class="fotos-pedido">
          ${suya ? figura(suya, 'La foto que mandó') : ''}
          ${modelo ? figura(`img/${modelo}.jpg`, `El modelo, ${texto(d.pieza)}`) : ''}
          ${!suya && !modelo ? '<p>Sin foto</p>' : ''}
        </div>

        <div class="impresora">
          <div class="comanda">
            <div class="papel">
              <div class="encabezado">
                ${palabra('punto bajo')}
                <p>Pedido</p>
                <p class="numero">${texto(d.numero)}</p>
              </div>

              <div class="casillas">
                <div><span>Fecha</span><b>${fecha(d.fecha)}</b></div>
                <div><span>Pieza</span><b>${texto(d.pieza)}</b></div>
                <div><span>Tipo</span><b>${texto(d.tipo || 'a definir')}</b></div>
              </div>

              ${fila('Para', texto(d.nombre))}
              ${
                fila(
                  'Contacto',
                  link
                    ? `<a href="${texto(link)}" target="_blank" rel="noopener noreferrer">${texto(d.contacto)}</a>`
                    : texto(d.contacto)
                )
              }
              ${fila('La va a usar', texto(d.uso))}
              ${
                fila(
                  'Color',
                  d.color &&
                    `${/^#[0-9a-f]{6}$/i.test(d.tono || '') ? `<i style="background:${d.tono}"></i>` : ''}${texto(d.color)}`
                )
              }
              ${fila('Material', texto(d.material))}
              ${fila('Medidas', texto(d.medidas))}
              ${fila('Asesor', texto(d.asesor))}
              ${fila('Hablamos', texto(d.horario))}
              ${fila('Notas', texto(d.notas))}
              ${
                d.faltaFoto
                  ? '<p class="aviso">Mandó una foto y no se pudo guardar. Pedísela cuando le escribas.</p>'
                  : ''
              }
            </div>

            <div class="talon">
              <fieldset${Pedidos.enLinea ? ' hidden' : ''}>
                <legend>¿En qué está?</legend>
                <div class="opciones">
                  ${Pedidos.ESTADOS.map(
                    (e, i) => `
                      <label>
                        <input type="radio" name="estado" value="${e}" id="e-${i}">
                        <i></i>${e}
                      </label>
                    `
                  ).join('')}
                </div>
              </fieldset>
              <div class="acciones">
                <button class="copiar" type="button" data-hacer="borrar">Borrar este pedido</button>
              </div>
              <p class="aviso" role="status"></p>
            </div>
          </div>
        </div>
      `;
      const aviso = mesa.querySelector('.talon .aviso'),
        acciones = mesa.querySelector('.acciones');
      const cerrado =
        '<button class="copiar" type="button" data-hacer="borrar">Borrar este pedido</button>';
      mesa.querySelector('fieldset').addEventListener('change', async (e) => {
        const caja = e.currentTarget;
        caja.disabled = true;
        aviso.textContent = '';
        try {
          await Pedidos.marcar(id, e.target.value);
          armado = { ...armado, estado: e.target.value };
        } catch {
          aviso.textContent = 'No se pudo cambiar. Probá de nuevo.';
          marcarEstado(armado.estado);
        }
        caja.disabled = false;
        mesa.querySelector('[name=estado]:checked')?.focus();
      });
      acciones.addEventListener('click', async (e) => {
        const que = e.target.dataset.hacer;
        if (que === 'borrar') {
          acciones.innerHTML = `
            <p>${
              Pedidos.enLinea
                ? 'Se borra de este navegador. En la planilla de punto bajo sigue anotado.'
                : 'Se borra para siempre, con su foto.'
            }</p>
            <button class="copiar" type="button" data-hacer="no">Dejarlo</button>
            <button class="copiar" type="button" data-hacer="si">Sí, borrarlo</button>
          `;
          acciones.querySelector('button').focus();
        }
        if (que === 'no') {
          acciones.innerHTML = cerrado;
          acciones.querySelector('button').focus();
        }
        if (que === 'si') {
          borrando = true;
          acciones.querySelectorAll('button').forEach((b) => {
            b.disabled = true;
          });
          try {
            await Pedidos.borrar(id);
            location.hash = 'pedidos';
          } catch {
            borrando = false;
            acciones.innerHTML = cerrado;
            aviso.textContent = 'No se pudo borrar. Probá de nuevo.';
          }
        }
      });
    };
    return conectar(raiz, (error, decir) =>
      Pedidos.mirar(
        id,
        (d) => {
          if (borrando) return;
          if (!d) {
            mesa.hidden = true;
            decir('Ese pedido no está. Puede que lo hayas borrado.');
            return;
          }
          decir('');
          mesa.hidden = false;
          if (!armado) armar(d);
          armado = d;
          marcarEstado(d.estado);
        },
        error
      )
    );
  }
  return { lista, detalle, activarLista, activarDetalle };
})();
