{
  const pantalla = document.getElementById("pantalla");
  const PIEZAS = CATEGORIAS.flatMap((c) =>
    c.piezas.map((p) => ({ ...p, cat: c })),
  );
  // Cada foto de la cartelera también se puede pedir, esté o no en productos
  const USOS = EN_USO.map((u) => {
    const base = PIEZAS.find((p) => p.id === u.pieza),
      cat = base ? base.cat : CATEGORIAS.find((c) => c.id === u.de);
    return {
      id: u.foto,
      foto: u.foto,
      foco: "50% 50%",
      nombre: base ? base.nombre : u.propia,
      tipo: (base && base.tipo) || cat.singular,
      medidas: (base && base.medidas) || cat.medidas,
      uso: u,
      cat: { id: "en-uso", nombre: "piezas en uso" },
    };
  });
  const buscar = (id) =>
    PIEZAS.find((p) => p.id === id) || USOS.find((p) => p.id === id);
  const img = (
    p,
    alt = `${p.nombre}, ${p.cat ? p.tipo || p.cat.singular : ""}`,
  ) =>
    `<img src="img/${p.foto}.jpg" alt="${alt}" style="object-position:${p.foco}">`;
  const escapar = (s) =>
    String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const pie =
    '<p class="credito">* Fotos de referencia de Pinterest, derechos a quien concierne. <a href="#aclaraciones">Links en “¿Por qué punto bajo?”</a></p>';
  const cabeza = (activa = "") => `
    <header class="cabeza">
      <a class="marca" href="#bienvenida">${palabra("punto bajo")}</a>
      <nav aria-label="Principal">
        ${[
          ["indice", "Piezas"],
          ["la-marca", "¿Por qué punto bajo?"],
          ["tu-pedido", "Tu idea"],
          ...(Pedidos.puede ? [["pedidos", "Mis Pedidos"]] : []),
        ]
          .map(
            ([h, t]) =>
              `<a href="#${h}"${h === activa ? ' aria-current="page"' : ""}>${t}</a>`,
          )
          .join("")}
      </nav>
    </header>
  `;

  /* ---------- pantallas ---------- */
  const bienvenida = () => `
    <section class="bienvenida">
      <div class="foto" data-foto>${img(buscar("bruma"))}</div>
      <div class="saludo">
        <h1 class="marca">${palabra("punto bajo", { tejer: true })}</h1>
        <div class="linea">
          <p>Crochet hecho a mano, a tu medida. No hay dos piezas iguales.</p>
          <a class="boton" href="#indice">Comenzar</a>
        </div>
      </div>
      ${pie}
    </section>
  `;

  // La lista de secciones: las categorías y, al final, la cartelera
  const SECCIONES = [
    ...CATEGORIAS,
    {
      id: "en-uso",
      nombre: "piezas en uso",
      singular: "piezas en uso",
      piezas: [
        {
          nombre: "Cartelera con polaroids",
          foto: "cartelera",
          foco: "50% 50%",
        },
      ],
    },
  ];
  const indice = () => `
    <section class="indice">
      <div class="lista">
        ${cabeza("indice")}
        <h1 class="oculto">Categorías</h1>
        <ul>
          ${SECCIONES.map(
            (c, i) =>
              `<li><a href="#${c.id}" data-i="${i}">${c.nombre[0].toUpperCase() + c.nombre.slice(1)}</a></li>`,
          ).join("")}
        </ul>
        ${pie}
      </div>
      <div class="vista" data-foto>
        ${SECCIONES.map((c) => `<div class="capa">${img({ ...c.piezas[0], cat: c })}</div>`).join("")}
      </div>
    </section>
  `;

  const categoria = (c) => {
    return `
      <section class="categoria">
        ${cabeza()}
        <div class="tira">
          <div class="fotos">
            ${c.piezas
              .map(
                (p, k) => `
                  <a href="#${p.id}"${p.grupo ? ` data-grupo="${p.grupo}"` : ""}${k ? "" : " data-foto"}>
                    ${img({ ...p, cat: c })}
                    <span>${p.nombre}</span>
                  </a>
                `,
              )
              .join("")}
          </div>
          <div class="flechas">
            ${[
              ["-1", "Ver la anterior", "M39 12H2M12 2 2 12l10 10"],
              ["1", "Ver la siguiente", "M1 12h37M28 2l10 10-10 10"],
            ]
              .map(
                ([d, t, l]) => `
                  <button type="button" data-paso="${d}" aria-label="${t}">
                    <svg viewBox="0 0 40 24" aria-hidden="true">
                      <path d="${l}"/>
                    </svg>
                  </button>
                `,
              )
              .join("")}
          </div>
        </div>
        <div class="titulo">
          ${
            c.grupos
              ? `
                <h1 class="oculto">${c.nombre}</h1>
                <div class="grupos">
                  ${c.grupos
                    .map(
                      (g) =>
                        `<button type="button" data-ver="${g.nombre}">${palabra(g.nombre)}</button>`,
                    )
                    .join("")}
                </div>
              `
              : `<h1>${palabra(c.nombre)}</h1>`
          }
          <p>${c.texto || ""}</p>
        </div>
        <footer>
          ${pie}
          <a class="sigue" href="#indice">Volver a categorías</a>
        </footer>
      </section>
    `;
  };

  const pieza = (p) => `
    <section class="pieza">
      ${cabeza()}
      <a class="sola${p.uso ? " entera" : ""}" data-foto href="#ficha-${p.id}" aria-label="Pedir ${p.nombre}">${img(p)}</a>
      <footer>
        <div>
          <h1>${p.nombre}</h1>
          <p>${p.uso ? `Así la lleva ${p.uso.nombre}. ${p.uso.para}.` : `${p.detalle} A pedido.`}</p>
        </div>
        ${
          p.uso
            ? `
              <div class="pedirla">
                <p>¿Querés pedir esta pieza?</p>
                <a class="boton" href="#ficha-${p.id}">Pedir</a>
              </div>
            `
            : `<a class="boton" href="#ficha-${p.id}">Pedir</a>`
        }
        <a class="sigue" href="#${p.cat.id}">Volver a ${p.grupo || p.cat.nombre}</a>
      </footer>
    </section>
  `;

  const laMarca = () => `
    <section class="nosotros">
      <div class="espuma" data-foto>
        <img src="img/espuma.jpg" alt="">
        <canvas aria-hidden="true"></canvas>
      </div>
      <div class="tapa">
        ${cabeza("la-marca")}
        <h1>${MARCA.frase}</h1>
        <button class="bajar" type="button" aria-label="Seguir leyendo">
          <svg viewBox="0 0 24 40" aria-hidden="true">
            <path d="M12 1v37M2 28l10 10 10-10"/>
          </svg>
        </button>
      </div>
      <div class="cuerpo">
        <p class="grande">${MARCA.texto}</p>
        <ol>
          ${MARCA.pasos.map(([t, d]) => `<li><h2>${t}</h2><p>${d}</p></li>`).join("")}
        </ol>
        <a class="boton" href="#indice">Ver las piezas</a>
      </div>
      <section class="aclaraciones" id="aclaraciones-texto">
        <h2>${ACLARACIONES.titulo}</h2>
        <div>${ACLARACIONES.textos.map((t) => `<p>${t}</p>`).join("")}</div>
        <ul>
          ${[
            ...CATEGORIAS.map((c) => [c.nombre, c.piezas]),
            ["piezas en uso", EN_USO],
            ["¿Por qué punto bajo?", [{ nombre: "Espuma", foto: "espuma" }]],
          ]
            .map(
              ([n, ps]) => `
                <li>
                  <h3>${n[0].toUpperCase() + n.slice(1)}</h3>
                  ${ps
                    .map(
                      (x) =>
                        `<a href="${LINKS[x.foto]}" target="_blank" rel="noopener noreferrer">${x.nombre}</a>`,
                    )
                    .join("")}
                </li>
              `,
            )
            .join("")}
        </ul>
      </section>
    </section>
  `;

  const enUso = () => `
    <section class="uso">
      ${cabeza()}
      <div class="intro">
        <h1>${palabra("piezas en uso")}</h1>
        <p>
          Cada pieza cambia según quién la lleva.<br>
          Hay piezas nuestras y piezas custom.<br>
          ¿Te gusta alguna? <a href="#tu-pedido">Pedí la tuya.</a>
        </p>
      </div>
      <ul class="cartelera">
        ${EN_USO.map(
          (u, i) => `
            <li>
              <a href="#${u.foto}">
                <i class="pinche"></i>
                <img src="img/${u.foto}.jpg" alt="${u.alt}" loading="lazy">
                <p>Pedido ${i + 1}</p>
                <h2>${u.nombre}</h2>
                <p>${u.para}</p>
                <span>Ver la pieza</span>
              </a>
            </li>
          `,
        ).join("")}
      </ul>
      <footer>
        <p class="credito">
          * Pedidos y nombres de ejemplo. Fotos de referencia de Pinterest, derechos a quien concierne.
          <a href="#aclaraciones">Links en “¿Por qué punto bajo?”</a>
        </p>
        <a class="sigue" href="#indice">Volver a categorías</a>
      </footer>
    </section>
  `;

  // Con cinco piezas o más, la tira se vuelve un carrusel: avanza sola de a una foto y da la vuelta sin saltos.
  // Se frena con el mouse o el teclado encima, y queda quieta cuando alguien la maneja a mano.
  let pararTira = () => {};
  function activarTira(desde) {
    pararTira();
    const tira = pantalla.querySelector(".tira"),
      caja = tira.querySelector(".fotos"),
      ancha = matchMedia("(min-width:761px)");
    caja.querySelectorAll("[data-copia]").forEach((a) => a.remove());
    const fotos = [...caja.children].filter((a) => !a.hidden),
      activo = fotos.length > 4 && ancha.matches;
    tira.classList.toggle("carrusel", activo);
    caja.scrollLeft = 0;
    const alCambiar = () => activarTira();
    ancha.addEventListener("change", alCambiar);
    const quitar = () => ancha.removeEventListener("change", alCambiar);
    pararTira = quitar;
    if (!activo) return;
    fotos.forEach((a) => {
      const k = a.cloneNode(true);
      k.dataset.copia = "";
      k.removeAttribute("data-foto");
      k.tabIndex = -1;
      k.setAttribute("aria-hidden", "true");
      caja.append(k);
    });
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paso = () => fotos[1].offsetLeft - fotos[0].offsetLeft,
      vuelta = () => paso() * fotos.length;
    let cuadro = 0,
      manual = quieto,
      meta = null;
    const poner = (x) => {
      const v = vuelta();
      caja.scrollLeft = ((x % v) + v) % v;
    };
    const mover = (d) => {
      const de = caja.scrollLeft,
        w = paso(),
        a = (Math.round((meta === null ? de : meta) / w) + d) * w,
        t0 = performance.now();
      cancelAnimationFrame(cuadro);
      meta = a;
      if (quieto) {
        poner(a);
        meta = null;
        return;
      }
      const ir = (t) => {
        const k = Math.min(1, (t - t0) / 1100),
          s = 1 - (1 - k) ** 4;
        poner(de + (a - de) * s);
        if (k < 1) cuadro = requestAnimationFrame(ir);
        else meta = null;
      };
      cuadro = requestAnimationFrame(ir);
    };
    if (desde) poner(fotos.indexOf(desde) * paso());
    const reloj = setInterval(() => {
      if (
        !manual &&
        !document.hidden &&
        !tira.matches(":hover") &&
        !tira.contains(document.activeElement)
      )
        mover(1);
    }, 3400);
    const soltar = () => {
      manual = true;
      cancelAnimationFrame(cuadro);
      meta = null;
    };
    const darVuelta = () => {
      if (meta === null && caja.scrollLeft >= vuelta())
        caja.scrollLeft -= vuelta();
    };
    const flecha = (e) => {
      manual = true;
      mover(+e.currentTarget.dataset.paso);
    };
    const botones = [...tira.querySelectorAll(".flechas button")];
    const rueda = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) soltar();
    };
    caja.addEventListener("wheel", rueda, { passive: true });
    caja.addEventListener("touchstart", soltar, { passive: true });
    caja.addEventListener("scroll", darVuelta);
    botones.forEach((b) => b.addEventListener("click", flecha));
    pararTira = () => {
      quitar();
      clearInterval(reloj);
      cancelAnimationFrame(cuadro);
      caja.removeEventListener("wheel", rueda);
      caja.removeEventListener("touchstart", soltar);
      caja.removeEventListener("scroll", darVuelta);
      botones.forEach((b) => b.removeEventListener("click", flecha));
    };
  }

  // Los botones del título: cada uno deja a la vista solo las piezas de su grupo
  function activarGrupos(c, inicial) {
    const botones = [...pantalla.querySelectorAll(".grupos button")],
      fotos = [...pantalla.querySelectorAll(".fotos a")],
      texto = pantalla.querySelector(".titulo p");
    const ver = (grupo) => {
      botones.forEach((b) =>
        b.setAttribute("aria-pressed", b.dataset.ver === grupo),
      );
      fotos.forEach((a) => {
        a.hidden = a.dataset.grupo !== grupo;
      });
      texto.textContent = c.grupos.find((g) => g.nombre === grupo).texto;
    };
    botones.forEach((b) =>
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-pressed") === "true") return;
        ver(b.dataset.ver);
        activarTira();
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          fotos
            .filter((a) => !a.hidden)
            .forEach((a, i) =>
              a.animate(
                { opacity: [0, 1], transform: ["translateY(14px)", "none"] },
                {
                  duration: 600,
                  delay: i * 70,
                  easing: "cubic-bezier(.2,.75,.1,1)",
                  fill: "backwards",
                },
              ),
            );
      }),
    );
    ver(inicial);
  }

  /* ---------- la comanda ---------- */
  const guardado = (k, v) => {
    try {
      return v === undefined
        ? localStorage.getItem(k)
        : localStorage.setItem(k, v);
    } catch {
      return null;
    }
  };
  let borrador = {};
  try {
    borrador = JSON.parse(guardado("pb-borrador")) || {};
  } catch {
    /* arranca vacía */
  }
  let referencia = null;
  // En la web publicada el número lo da la planilla al cerrar el pedido
  const numero = () =>
    Pedidos.enLinea
      ? "----"
      : String((+guardado("pb-numero") || 0) + 1).padStart(4, "0");
  const hoy = () =>
    new Date().toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });

  // El nombre siempre con mayúscula: "maría de los ángeles" queda "María de los Ángeles"
  const conMayuscula = (n) =>
    n
      .trim()
      .split(/\s+/)
      .map((x, i) => {
        const min = x.toLocaleLowerCase("es"),
          parejo =
            x === min || (x.length > 1 && x === x.toLocaleUpperCase("es"));
        if (i && ["de", "del", "la", "las", "los", "y"].includes(min))
          return min;
        return (parejo ? min : x).replace(
          /(^|[-'’])(\p{L})/gu,
          (_, s, l) => s + l.toLocaleUpperCase("es"),
        );
      })
      .join(" ");

  const comanda = (p) => {
    const b = borrador,
      medidas = p ? p.medidas || p.cat.medidas : ["Largo", "Ancho", "Alto"];

    const campo = (id, etiqueta, extra = "") => `
      <label class="renglon" for="f-${id}">
        <span>${etiqueta}</span>
        <input id="f-${id}" name="${id}" value="${escapar(b[id] || "")}" autocomplete="off" ${extra}>
      </label>
    `;

    const elegir = (id, etiqueta, lista, extra = "") => `
      <fieldset class="renglon">
        <legend>${etiqueta}</legend>
        <div class="opciones">
          ${lista
            .map(
              (m, i) => `
                <label>
                  <input
                    type="radio"
                    name="${id}"
                    value="${m}"
                    id="f-${id}${i}"${b[id] === m ? " checked" : ""} ${extra}
                  >
                  <i></i>${m}
                </label>
              `,
            )
            .join("")}
        </div>
      </fieldset>
    `;

    return `
      <form class="comanda" novalidate>
        <div class="papel">
          <div class="encabezado">
            ${palabra("punto bajo")}
            <p>Pedido</p>
            <p class="numero">${numero()}</p>
          </div>

          <div class="casillas">
            <div><span>Fecha</span><b>${hoy()}</b></div>
            <div><span>Pieza</span><b>${p ? p.nombre : "Tu idea"}</b></div>
            <div><span>Tipo</span><b>${p ? p.tipo || p.cat.singular : "a definir"}</b></div>
          </div>

          ${
            p && p.uso
              ? `
                <div class="renglon adjunta">
                  <span>Foto adjunta</span>
                  <img src="img/${p.foto}.jpg" alt="${p.uso.alt}">
                  <b>La de ${p.uso.nombre}</b>
                </div>
              `
              : ""
          }
          ${campo("nombre", "Para", 'required placeholder="tu nombre"')}
          ${elegir("sexo", "Sos", Object.keys(SEXO))}
          ${campo("contacto", "Contacto", 'required placeholder="Instagram o WhatsApp"')}
          ${campo("uso", "La voy a usar", 'placeholder="en la oficina"')}

          <fieldset class="renglon">
            <legend>Color</legend>
            <div class="colores">
              ${COLORES.map(
                ([n, h], i) => `
                  <label class="muestra" title="${n}">
                    <input
                      type="radio"
                      name="color"
                      value="${n}"
                      id="f-c${i}"${(b.color || []).includes(n) ? " checked" : ""}
                    >
                    <i style="background:${h}"></i>
                    <span>${n}</span>
                  </label>
                `,
              ).join("")}
            </div>

            <div class="opciones">
              <label>
                <input
                  type="radio"
                  name="color"
                  value="${COLOR_PROPIO}"
                  id="f-propio"${(b.color || []).includes(COLOR_PROPIO) ? " checked" : ""}
                >
                <i></i>Tengo un color en mente
              </label>
            </div>

            <div class="propio">
              <label class="muestra">
                <input
                  type="color"
                  id="f-tono"
                  value="${/^#[0-9a-f]{6}$/i.test(b.colorPropio || "") ? b.colorPropio : "#8a6f4e"}"
                  aria-label="Elegir tu color"
                >
                <span>Tu color</span>
              </label>
              <input
                name="colorPropio"
                id="f-color-propio"
                value="${escapar(b.colorPropio || "")}"
                autocomplete="off"
                aria-label="Contame tu color"
                placeholder="elegilo o contame cuál"
              >
            </div>
          </fieldset>

          ${elegir("material", "Material", MATERIALES)}

          <fieldset class="medidas">
            <legend class="oculto">Medidas</legend>
            ${medidas
              .map((m) => {
                const k = "medida " + m;
                return `
                  <label for="f-${m}">
                    <span>${m}</span>
                    <input${m === "Cantidad" ? "" : ' placeholder="cm"'}
                      id="f-${m}"
                      name="${k}"
                      inputmode="decimal"
                      autocomplete="off"
                      value="${escapar(b[k] || "")}"
                    >
                  </label>
                `;
              })
              .join("")}
          </fieldset>

          <div class="asesor">
            <p><b>Vas a hablar con un asesor</b></p>
            ${elegir(
              "asesor",
              "Sabemos que no todos queremos lo mismo. ¿Preferís un asesor...",
              ASESOR,
              "required",
            )}
            ${elegir("horario", "Hablamos", HORARIOS, "required")}
          </div>

          <label class="notas" for="f-notas">
            <span>Notas</span>
            <textarea
              id="f-notas"
              name="notas"
              rows="3"
              maxlength="2000"
            >${escapar(b.notas || "")}</textarea>
          </label>
          <span id="contador-notas">0 / 2000</span>

          <p class="total">
            <span>Total</span>
            <b>Indicado por asesor</b>
          </p>
          <p class="aviso" role="alert"></p>
        </div>

        <div class="talon">
          <button class="boton" type="submit">Cerrar pedido</button>
          <p>Es una pieza única. El presupuesto sale de tus medidas, tu color y tu material.</p>
          <p>${
            Pedidos.enLinea
              ? `Es un proyecto de muestra: no se vende nada. Lo que completes, ${p ? "con tu contacto" : "con tu contacto y tu foto"}, se guarda en una planilla privada.`
              : "Es un proyecto de muestra: no se vende nada. El pedido se guarda solo en este navegador."
          }</p>
        </div>
      </form>
    `;
  };

  const ficha = (p) => `
    <section class="ficha">
      ${cabeza(p ? "" : "tu-pedido")}
      <div class="mesa">
        ${
          p
            ? `<div class="sola" data-foto>${img(p)}</div>`
            : `
              <label class="sola suelta" data-foto for="f-foto">
                ${
                  referencia
                    ? `<img src="${referencia.url}" alt="Tu foto de referencia">`
                    : "<span>Subí la foto de lo que tenés en mente</span>"
                }
                <input id="f-foto" type="file" accept="image/*">
              </label>
            `
        }
        <div class="impresora">
          <h1 class="oculto">${p ? "Ficha de " + p.nombre : "Tu idea"}</h1>
          ${comanda(p)}
        </div>
      </div>
      <footer>
        ${pie}
        ${
          p
            ? `<a class="sigue" href="#${p.cat.id}">Volver a ${p.grupo || p.cat.nombre}</a>`
            : '<a class="sigue" href="#indice">Elegir un modelo</a>'
        }
      </footer>
    </section>
  `;

  function activarComanda(p) {
    const form = pantalla.querySelector(".comanda"),
      aviso = form.querySelector(".aviso");
    const tono = form.querySelector("#f-tono");
    form.addEventListener("input", (e) => {
      if (e.target === tono) form.elements.colorPropio.value = tono.value; // el color elegido queda escrito al lado
      const d = new FormData(form);
      const nuevo = { ...borrador };
      for (const [k, v] of d)
        if (typeof v === "string" && k !== "color") nuevo[k] = v;
      nuevo.color = d.getAll("color");
      borrador = nuevo;
      guardado("pb-borrador", JSON.stringify(borrador));
    });
    const para = form.elements.nombre;
    const prolijo = () => {
      para.value = conMayuscula(para.value);
      if (borrador.nombre) {
        borrador.nombre = para.value;
        guardado("pb-borrador", JSON.stringify(borrador));
      }
    };
    para.addEventListener("change", prolijo);
    // Solo en "Tu idea": de los modelos del catálogo la foto ya está
    if (!p)
      pantalla.querySelector("#f-foto").addEventListener("change", (e) => {
        const f = e.target.files[0];
        if (!f) return;
        if (referencia) URL.revokeObjectURL(referencia.url);
        referencia = {
          nombre: f.name,
          url: URL.createObjectURL(f),
          archivo: f,
        };
        pantalla
          .querySelector(".suelta")
          .querySelector("img, span")
          .replaceWith(
            Object.assign(new Image(), {
              src: referencia.url,
              alt: "Tu foto de referencia",
            }),
          );
      });
    // Si se guardan en el navegador, el número que se ve es el que sigue de verdad
    Pedidos.listo
      .then((si) => si && !Pedidos.enLinea && Pedidos.proximo())
      .then((n) => {
        if (n && form.isConnected && !form.inert)
          form.querySelector(".numero").textContent = String(n).padStart(
            4,
            "0",
          );
      })
      .catch(() => {});
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.inert) return;
      const avisos = {
        nombre: "Falta tu nombre.",
        contacto: "Falta un contacto para escribirte.",
        asesor: "Falta elegir qué asesor preferís.",
        horario: "Falta elegir en qué horario hablamos.",
      };
      const falta = Object.keys(avisos).find(
        (k) => !form.elements[k].value.trim(),
      );
      if (falta) {
        aviso.textContent = avisos[falta];
        form.querySelector(`[name="${falta}"]`).focus();
        return;
      }
      prolijo();
      const b = borrador,
        medidas = (p ? p.medidas || p.cat.medidas : ["Largo", "Ancho", "Alto"])
          .filter((m) => b["medida " + m])
          .map(
            (m) => `${m} ${b["medida " + m]}${m === "Cantidad" ? "" : " cm"}`,
          )
          .join(", ");
      const colores = (b.color || [])
        .map((c) =>
          c === COLOR_PROPIO && b.colorPropio ? `${c} (${b.colorPropio})` : c,
        )
        .join(", ");
      const boton = form.querySelector("[type=submit]"),
        frenar = (si) => {
          form.inert = si;
          boton.textContent = si ? "Guardando tu pedido" : "Cerrar pedido";
        };
      let n = numero(),
        faltaFoto = false,
        guardadoAca = false;
      if (!Pedidos.resuelto) {
        frenar(true);
        await Promise.race([
          Pedidos.listo,
          new Promise((r) => setTimeout(r, 8000)),
        ]);
      }
      if (!Pedidos.resuelto) {
        frenar(false);
        aviso.textContent =
          "Todavía se está conectando. Probá de nuevo en unos segundos.";
        return;
      }
      if (Pedidos.recibe) {
        frenar(true);
        aviso.textContent = "";
        const propio = (b.color || [])[0] === COLOR_PROPIO,
          muestra = COLORES.find(([c]) => c === (b.color || [])[0]);
        try {
          ({ numero: n, faltaFoto } = await Pedidos.guardar(
            {
              pieza: p ? p.nombre : "Su idea",
              piezaId: p ? p.id : "",
              tipo: p ? p.tipo || p.cat.singular : "",
              fotoPieza: p ? p.foto : "",
              nombre: b.nombre,
              sexo: b.sexo || "",
              contacto: b.contacto.trim(),
              uso: b.uso || "",
              color: colores,
              tono: propio ? b.colorPropio || "" : muestra ? muestra[1] : "",
              material: b.material || "",
              medidas,
              asesor: b.asesor,
              horario: b.horario,
              notas: b.notas || "",
            },
            !p && referencia ? referencia.archivo : null,
          ));
          guardadoAca = true;
        } catch {
          frenar(false);
          aviso.textContent =
            "No se pudo guardar tu pedido. No perdiste nada, probá de nuevo.";
          return;
        }
        form.querySelector(".numero").textContent = n;
      }
      const texto = [
        `punto bajo, pedido ${n}`,
        `Pieza: ${p ? `${p.nombre} (${p.tipo || p.cat.singular})` : "mi idea, con foto"}`,
        p && p.uso && `Foto adjunta: la de ${p.uso.nombre}, en Piezas en uso`,
        `Para: ${b.nombre}`,
        `Contacto: ${b.contacto}`,
        b.uso && `Uso: ${b.uso}`,
        colores && `Color: ${colores}`,
        b.material && `Material: ${b.material}`,
        medidas && `Medidas: ${medidas}`,
        `Asesor: ${b.asesor}`,
        `Horario para hablar: ${b.horario}`,
        b.notas && `Notas: ${b.notas}`,
        !p &&
          referencia &&
          (!guardadoAca || faltaFoto) &&
          "Foto de referencia: la adjunto en el mensaje",
      ]
        .filter(Boolean)
        .join("\n");
      if (!guardadoAca) guardado("pb-numero", +n);
      borrador = {};
      guardado("pb-borrador", "{}");
      if (!p) referencia = null;
      aviso.textContent = "";
      if (!form.isConnected) return; // se fue a otra página mientras se guardaba
      frenar(false);
      cerrarEnSobre({
        form,
        texto,
        numero: n,
        nombre: b.nombre,
        trato: SEXO[b.sexo],
        faltaFoto,
      });
    });
  }

  /* ---------- recorrido ---------- */
  let apagar = () => {},
    origen = null,
    actual = null;
  const RUTAS = {
    bienvenida,
    indice,
    "la-marca": laMarca,
    "en-uso": enUso,
    "tu-pedido": () => ficha(null),
  };

  function dibujar(ruta) {
    document.body.classList.remove("con-sobre");
    const aclara = ruta === "aclaraciones";
    if (aclara) ruta = "la-marca"; // misma página, más abajo
    apagar();
    apagar = () => {};
    pararTira();
    pararTira = () => {};
    const cat = CATEGORIAS.find((c) => c.id === ruta),
      p = buscar(ruta.replace(/^ficha-/, ""));
    let nombre = "punto bajo";
    const pedido = /^pedido-([\w-]+)$/.exec(ruta);
    if (ruta === "pedidos") {
      pantalla.innerHTML = Panel.lista(cabeza("pedidos"));
      apagar = Panel.activarLista(pantalla);
      nombre = "Pedidos, punto bajo";
    } else if (pedido) {
      pantalla.innerHTML = Panel.detalle(cabeza("pedidos"), pedido[1]);
      apagar = Panel.activarDetalle(pantalla, pedido[1]);
      nombre = `Pedido ${pedido[1]}, punto bajo`;
    } else if (RUTAS[ruta]) pantalla.innerHTML = RUTAS[ruta]();
    else if (cat) {
      pantalla.innerHTML = categoria(cat);
      nombre = `${cat.nombre}, punto bajo`;
    } else if (p) {
      pantalla.innerHTML = ruta.startsWith("ficha-") ? ficha(p) : pieza(p);
      nombre = `${p.nombre}, punto bajo`;
    } else {
      ruta = "bienvenida";
      pantalla.innerHTML = bienvenida();
    }
    document.title = nombre;
    document.body.dataset.ruta = cat
      ? "categoria"
      : p
        ? ruta.startsWith("ficha-")
          ? "ficha"
          : "pieza"
        : ruta;
    scrollTo(0, 0);
    if (aclara) pantalla.querySelector(".aclaraciones").scrollIntoView();
    if (ruta === "indice") activarIndice(actual);
    if (ruta === "tu-pedido" || ruta.startsWith("ficha-"))
      activarComanda(ruta === "tu-pedido" ? null : p);
    if (ruta === "la-marca")
      pantalla.querySelector(".bajar").addEventListener("click", () =>
        pantalla.querySelector(".cuerpo").scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        }),
      );
    if (ruta === "la-marca")
      apagar = moverCafe(pantalla.querySelector("canvas"));
    if (cat && cat.grupos)
      activarGrupos(
        cat,
        (
          cat.piezas.find(
            (x) => x.id === (actual || "").replace(/^ficha-/, ""),
          ) || cat.piezas[0]
        ).grupo,
      );
    // al volver desde una pieza, la foto regresa a su lugar en la categoría
    if (cat && actual) {
      const v = pantalla.querySelector(
        `.fotos a[href="#${actual.replace(/^ficha-/, "")}"]`,
      );
      if (v) {
        pantalla.querySelector("[data-foto]").removeAttribute("data-foto");
        v.dataset.foto = "";
      }
    }
    if (cat) {
      const v = pantalla.querySelector(".fotos [data-foto]");
      activarTira(v && !v.hidden ? v : null);
    }
    // y al volver a la cartelera, a la misma polaroid
    if (ruta === "en-uso" && actual) {
      const v = pantalla.querySelector(
        `.cartelera a[href="#${actual.replace(/^ficha-/, "")}"]`,
      );
      if (v) {
        v.scrollIntoView({ block: "center" });
        v.querySelector("img").dataset.foto = "";
      }
    }
    actual = aclara ? "aclaraciones" : ruta;
  }

  function activarIndice(previa) {
    const capas = [...pantalla.querySelectorAll(".capa")],
      enlaces = [...pantalla.querySelectorAll(".lista li a")];
    let z = 1,
      activa = -1;
    const mostrar = (i, seco) => {
      if (i === activa) return;
      activa = i;
      enlaces.forEach((a, k) => a.classList.toggle("activa", k === i));
      capas[i].style.zIndex = ++z;
      capas[i].classList.remove("entra");
      if (!seco) {
        void capas[i].offsetWidth;
        capas[i].classList.add("entra");
      }
    };
    enlaces.forEach((a, i) => {
      for (const ev of ["pointerenter", "focus"])
        a.addEventListener(ev, () => mostrar(i));
    });
    mostrar(
      Math.max(
        0,
        SECCIONES.findIndex((c) => c.id === previa),
      ),
      true,
    );
  }

  function ir() {
    const ruta = location.hash.slice(1) || "bienvenida";
    if (ruta === actual) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!actual || !document.startViewTransition || quieto) {
      dibujar(ruta);
      origen = null;
      return;
    }
    const vieja =
      origen && origen.isConnected
        ? origen
        : pantalla.querySelector("[data-foto]");
    pantalla
      .querySelectorAll("[data-foto]")
      .forEach((f) => f.removeAttribute("data-foto"));
    if (vieja) vieja.dataset.foto = "";
    origen = null;
    document.startViewTransition(() => dibujar(ruta)).ready.catch(() => {}); // si llega otra antes, se saltea
  }
  addEventListener("hashchange", ir);
  pantalla.addEventListener("click", (e) => {
    const a = e.target.closest(".fotos a, .sola, .cartelera a");
    if (a) origen = a.closest(".cartelera") ? a.querySelector("img") : a;
  });

  // En la bienvenida también se entra bajando con la rueda o con las flechas
  let frenado = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (actual === "bienvenida" && e.deltaY > 24 && Date.now() > frenado) {
        frenado = Date.now() + 1500;
        location.hash = "indice";
      }
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (
      actual === "bienvenida" &&
      ["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)
    )
      location.hash = "indice";
  });
  ir();
  // El link a los pedidos aparece cuando el navegador deja guardarlos
  Pedidos.listo.then((si) => {
    const n = si && pantalla.querySelector("nav");
    if (n && !n.querySelector('[href="#pedidos"]'))
      n.insertAdjacentHTML(
        "beforeend",
        `<a href="#pedidos"${/^pedido/.test(actual) ? ' aria-current="page"' : ""}>Mis Pedidos</a>`,
      );
  });
}
