// El cierre del pedido: se corta el talón, el ticket se dobla y entra en un sobre.
// Los dos sobres van como una carta real: adelante el destino, atrás quien la manda.
// El claro va de la persona a punto bajo; el marrón, de punto bajo a la persona, y se abre solo.
const SOBRE = (clase, abierto, remite) => `
  <div class="sobre ${clase}${abierto ? ' abierto' : ''}">
    <div class="dorso"></div>
    <div class="solapa"></div>
    <div class="frente">
      <svg viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 50 34 100 0V62H0Z"/>
        <path class="pliegue" d="M0 62 43 29.2M100 62 57 29.2"/>
      </svg>
      ${remite}
    </div>
  </div>
`;

async function cerrarEnSobre({ form, texto, numero, nombre, trato, faltaFoto }) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seccion = form.closest('section'),
    papel = form.querySelector('.papel'),
    talon = form.querySelector('.talon');
  const mover = (el, cuadros, ms, extra) =>
    el.animate(cuadros, { duration: ms, fill: 'both', easing: 'cubic-bezier(.6,0,.2,1)', ...extra })
      .finished;
  form.querySelector('button').disabled = true;

  const escena = document.createElement('div');
  escena.className = 'envio';
  escena.setAttribute('role', 'dialog');
  escena.setAttribute('aria-modal', 'true');
  escena.setAttribute('aria-label', 'Tu pedido');
  escena.innerHTML = `
    <div class="telon"></div>
    <article class="carta" hidden>
      <h2 tabindex="-1">${trato || 'Hola,'} <span></span>:</h2>
      <p>Gracias por tu compra.</p>
      <p>Tu número de pedido es el <b>${numero}</b>. Tenelo a mano ante cualquier consulta.</p>
      ${faltaFoto ? '\n    <p>Tu foto no se pudo guardar. Mandala cuando te escribamos.</p>' : ''}
      <p>Un asesor se va a estar comunicando con vos.</p>
      <p>Muchas gracias por tu interés,</p>
      ${palabra('punto bajo')}
      <div class="cierre">
        <a class="boton" href="#indice">Seguir mirando</a>
        <button class="copiar" type="button">Copiar el pedido</button>
      </div>
    </article>
  `;
  const telon = escena.querySelector('.telon'),
    carta = escena.querySelector('.carta');
  carta.querySelector('h2 span').textContent = nombre.split(/\s+/)[0];
  const copiar = carta.querySelector('.copiar');
  copiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(texto);
      copiar.textContent = 'Copiado';
    } catch {
      const t = Object.assign(document.createElement('textarea'), {
        value: texto,
        readOnly: true,
        rows: 6,
      });
      t.setAttribute('aria-label', 'Texto del pedido');
      copiar.replaceWith(t);
      t.select();
    }
  });
  const abrirCarta = () => {
    carta.hidden = false;
    carta.querySelector('h2').focus({ preventScroll: true });
  };
  const montar = () => {
    seccion.append(escena);
    document.body.classList.add('con-sobre');
    for (const el of seccion.children) if (el !== escena) el.inert = true;
  };

  if (quieto) {
    montar();
    abrirCarta();
    return;
  }

  // 1. El talón se corta por la línea de puntos
  await mover(
    talon,
    [
      { transform: 'none' },
      {
        transform: 'translateY(5px) rotate(2.5deg)',
        offset: 0.35,
        easing: 'cubic-bezier(.5,0,.9,.5)',
      },
      { transform: 'translate(-14px,70vh) rotate(11deg)' },
    ],
    720
  );

  // 2. El ticket se dobla en acordeón mientras se achica
  const r = papel.getBoundingClientRect(),
    vw = innerWidth,
    vh = innerHeight;
  const ancho = Math.min(380, vw - 48),
    alto = Math.round(ancho * 0.62),
    arriba = Math.round(vh / 2 - alto / 2 + Math.min(70, vh * 0.08));
  escena.style.setProperty('--ancho', ancho + 'px');
  escena.style.setProperty('--arriba', arriba + 'px');
  const escala = (ancho - 36) / r.width,
    partes = Math.max(2, Math.ceil((r.height * escala) / (alto - 26))),
    h = r.height / partes;
  const doblado = document.createElement('div');
  doblado.className = 'doblado comanda';
  doblado.setAttribute('aria-hidden', 'true');
  doblado.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${h}px;view-transition-name:none`;
  const copia = papel.cloneNode(true),
    originales = papel.querySelectorAll('input, textarea');
  copia.querySelectorAll('input, textarea').forEach((x, i) => {
    const o = originales[i];
    if (o.type !== 'file') {
      if (x.tagName === 'TEXTAREA') x.textContent = o.value;
      else x.setAttribute('value', o.value);
    }
    x.toggleAttribute('checked', !!o.checked);
    x.removeAttribute('name');
    x.removeAttribute('placeholder');
    x.tabIndex = -1;
  });
  copia.querySelectorAll('[id]').forEach((x) => {
    if (x.id !== 'f-propio') x.removeAttribute('id');
  });
  let padre = doblado;
  const pliegues = [];
  for (let i = 0; i < partes; i++) {
    const parte = document.createElement('div'),
      cara = document.createElement('div'),
      reves = document.createElement('div');
    parte.className = 'parte';
    cara.className = 'cara';
    reves.className = 'reves';
    parte.style.cssText = `top:${i ? h : 0}px;height:${h}px`;
    const hoja = copia.cloneNode(true);
    hoja.style.cssText = `position:absolute;left:0;top:${-i * h}px;width:${r.width}px;height:${r.height}px`;
    cara.append(hoja);
    parte.append(cara, reves);
    padre.append(parte);
    padre = parte;
    if (i) pliegues.push(parte);
  }
  escena.insertAdjacentHTML('beforeend', SOBRE('ida', true, '<b class="remite"></b>'));
  const ida = escena.querySelector('.ida');
  // achica el nombre hasta que entre en el sobre
  const escribir = (el, parte) => {
    el.textContent = nombre;
    const c = (ancho * parte) / el.scrollWidth;
    if (c < 1)
      el.style.fontSize = Math.max(15, parseFloat(getComputedStyle(el).fontSize) * c) + 'px';
  };
  document.fonts
    .load("40px 'Pinyon Script'", nombre)
    .catch(() => {})
    .then(() => escribir(ida.querySelector('.remite'), 0.7));
  escena.append(doblado);
  montar();
  papel.style.visibility = 'hidden';
  const x = (vw - r.width * escala) / 2 - r.left,
    afuera = arriba - h * escala - 22 - r.top,
    adentro = arriba + 12 - r.top;
  mover(telon, { opacity: [0, 1] }, 600);
  mover(ida, { transform: ['translateY(70vh)', 'none'] }, 850, {
    delay: 150,
    easing: 'cubic-bezier(.2,.7,.1,1)',
  });
  pliegues.forEach((p, i) =>
    mover(p, { transform: ['rotateX(0deg)', `rotateX(${i % 2 ? 179.5 : -179.5}deg)`] }, 950, {
      delay: 50,
    })
  );
  await mover(
    doblado,
    { transform: ['none', `translate(${x}px,${afuera}px) scale(${escala})`] },
    1000
  );

  // 3. Entra en el sobre, la solapa se cierra y el sobre sube
  doblado.style.left = r.left - (vw - ancho) / 2 + 'px';
  doblado.style.top = r.top - arriba + 'px';
  ida.insertBefore(doblado, ida.querySelector('.frente')); // queda entre el dorso y el frente
  await mover(
    doblado,
    {
      transform: [
        `translate(${x}px,${afuera}px) scale(${escala})`,
        `translate(${x}px,${adentro}px) scale(${escala})`,
      ],
    },
    650
  );
  await cerrarSolapa(ida, mover);
  doblado.remove();
  // se da vuelta: del otro lado está el destino, punto bajo. Recién ahí se va
  ida.insertAdjacentHTML('beforeend', `<div class="destino">${palabra('punto bajo')}</div>`);
  await darVuelta(ida, 'de-frente', mover, 250);
  await new Promise((r) => setTimeout(r, 500));
  await mover(
    ida,
    [
      { transform: 'none' },
      { transform: 'translateY(16px)', offset: 0.28 },
      { transform: 'translateY(-110vh) rotate(-3deg)' },
    ],
    600,
    { easing: 'cubic-bezier(.6,0,.7,.4)' }
  );
  ida.remove();

  // 4. Baja la respuesta del lado del nombre, se da vuelta y queda el sello a la vista
  escena.insertAdjacentHTML(
    'beforeend',
    `
    <div class="abrir" aria-hidden="true">
      <div class="giro">
        ${SOBRE('vuelta', false, palabra('punto bajo'))}
        <div class="destino"><b></b></div>
      </div>
    </div>
  `
  );
  const abrir = escena.querySelector('.abrir'),
    vuelta = abrir.querySelector('.sobre'),
    giro = abrir.querySelector('.giro'),
    firma = abrir.querySelector('b');
  vuelta
    .querySelector('.solapa')
    .insertAdjacentHTML('beforeend', '<img class="sello" src="img/sello.webp" alt="">');
  await document.fonts.load("40px 'Pinyon Script'", nombre).catch(() => {});
  escribir(firma, 0.8);
  // cae como un papel: se hamaca y se apoya, siempre con el nombre derecho y de frente
  await mover(
    giro,
    [
      { transform: 'translate(-9vw,-105vh) rotate(-11deg)', easing: 'cubic-bezier(.3,.1,.5,1)' },
      {
        transform: 'translate(3vw,-34vh) rotate(6deg)',
        offset: 0.5,
        easing: 'cubic-bezier(.45,0,.55,1)',
      },
      {
        transform: 'translate(-1vw,-5vh) rotate(-2.5deg)',
        offset: 0.8,
        easing: 'cubic-bezier(.45,0,.4,1)',
      },
      { transform: 'none' },
    ],
    1250,
    { easing: 'linear' }
  );
  await darVuelta(giro, 'dorso-a-la-vista', mover, 750);
  giro.getAnimations().forEach((a) => a.cancel());
  await new Promise((r) => setTimeout(r, 650)); // un momento para ver el sello

  // 5. Se abre sola y sale la carta
  await mover(
    vuelta.querySelector('.sello'),
    { transform: ['scale(1)', 'scale(.93)', 'scale(1)'] },
    260
  );
  await abrirSolapa(vuelta, mover);
  carta.hidden = false;
  vuelta.insertBefore(carta, vuelta.querySelector('.frente'));
  const cw = carta.offsetWidth,
    ch = carta.offsetHeight,
    k = (ancho - 32) / cw,
    dx = (ancho - cw) / 2;
  const asoma = Math.min(alto * 0.78, arriba - 12),
    base = 10;
  const corte = (visible) => `inset(0 0 ${Math.max(0, ch - visible / k)}px 0)`;
  confetis(escena, vw / 2, arriba, ancho);
  await mover(
    carta,
    {
      transform: [
        `translate(${dx}px,${base}px) scale(${k})`,
        `translate(${dx}px,${base - asoma}px) scale(${k})`,
      ],
      clipPath: [corte(alto - base - 6), corte(alto - base - 6 + asoma)],
    },
    800
  );
  // ya afuera, la carta pasa adelante y el sobre se va
  escena.append(carta);
  carta.getAnimations().forEach((a) => a.cancel());
  const c = carta.getBoundingClientRect(),
    desde = `translate(${vw / 2 - (c.left + c.width / 2)}px,${arriba + base - asoma - c.top}px) scale(${k})`;
  mover(vuelta, { transform: ['none', 'translateY(110vh)'] }, 800, {
    easing: 'cubic-bezier(.6,0,.8,.4)',
  });
  await mover(
    carta,
    { transform: [desde, 'none'], clipPath: [corte(alto - base - 6 + asoma), 'inset(0 0 0px 0)'] },
    800
  );
  carta.getAnimations().forEach((a) => a.cancel());
  abrir.remove();
  abrirCarta();
}

// Media vuelta en dos mitades: se angosta hasta quedar de canto, cambia de cara y se vuelve a abrir.
// Es un movimiento plano, sin 3D, para que se dibuje igual en todos los navegadores.
const darVuelta = async (el, clase, mover, espera) => {
  const cuadro = (y, ancho, sesgo) => `translateY(${y}px) skewY(${sesgo}deg) scaleX(${ancho})`;
  await mover(el, { transform: [cuadro(0, 1, 0), cuadro(-20, 0.02, 5)] }, 300, {
    delay: espera,
    easing: 'cubic-bezier(.55,0,.95,.55)',
  });
  el.classList.add(clase);
  await mover(el, { transform: [cuadro(-20, 0.02, -5), cuadro(0, 1, 0)] }, 460, {
    easing: 'cubic-bezier(.1,.5,.25,1)',
  });
};

const cerrarSolapa = async (sobre, mover) => {
  const s = sobre.querySelector('.solapa');
  await mover(s, { transform: ['rotateX(180deg)', 'rotateX(90deg)'] }, 240, { easing: 'ease-in' });
  sobre.classList.remove('abierto');
  await mover(s, { transform: ['rotateX(90deg)', 'rotateX(0deg)'] }, 260, { easing: 'ease-out' });
};
const abrirSolapa = async (sobre, mover) => {
  const s = sobre.querySelector('.solapa');
  await mover(s, { transform: ['rotateX(0deg)', 'rotateX(90deg)'] }, 260, { easing: 'ease-in' });
  sobre.classList.add('abierto');
  await mover(s, { transform: ['rotateX(90deg)', 'rotateX(180deg)'] }, 260, { easing: 'ease-out' });
};

// Papelitos gris plata, mates: saltan con la carta, planean por toda la pantalla y se apagan solos
function confetis(escena, x0, y0, ancho) {
  const w = escena.clientWidth,
    h = escena.clientHeight,
    azar = (a, b) => a + Math.random() * (b - a);
  const grises = ['#BDBCBA', '#A3A2A1', '#8B8A8A', '#737272'],
    caja = document.createElement('div');
  caja.className = 'confetis';
  caja.setAttribute('aria-hidden', 'true');
  const vuelos = Array.from({ length: w < 700 ? 110 : 170 }, (_, i) => {
    const papel = document.createElement('i'),
      dura = azar(3.4, 5),
      pasos = 14,
      cuadros = [];
    papel.style.cssText = `width:${azar(9, 16)}px;height:${azar(6, 11)}px;background:${grises[i % 4]}`;
    let x = x0 + azar(-0.4, 0.4) * ancho,
      y = y0 + azar(0, 12),
      vx = azar(-1, 1) * Math.min(w * 1.1, 1150),
      vy = -azar(0.5, 1.5) * Math.min(h * 1.15, 1000);
    const giro = azar(-260, 260),
      vuelco = azar(500, 1300) * (i % 2 ? 1 : -1),
      fase = azar(0, 6.3),
      dt = dura / pasos / 10;
    for (let k = 0; k <= pasos; k++) {
      const q = k / pasos;
      cuadros.push({
        transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(giro * q).toFixed(1)}deg) rotateX(${(vuelco * q).toFixed(1)}deg)`,
        opacity: q < 0.8 ? 1 : (1 - q) * 5,
      });
      for (let n = 0; n < 10; n++) {
        vx *= Math.exp(-2 * dt);
        vy = vy * Math.exp(-2 * dt) + 560 * dt;
        x += (vx + Math.sin(fase + q * dura * 3) * 34) * dt;
        y += vy * dt;
      }
    }
    caja.append(papel);
    return () =>
      papel.animate(cuadros, { duration: dura * 1000, delay: azar(0, 280), fill: 'both' }).finished;
  });
  escena.append(caja);
  Promise.all(vuelos.map((v) => v()))
    .catch(() => {})
    .then(() => caja.remove());
}
