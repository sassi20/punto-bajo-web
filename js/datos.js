// Todo lo que se lee en la web se cambia acá: categorías, textos y piezas.
const CATEGORIAS = [
  { id: 'overcloths', nombre: 'overcloths', singular: 'overcloth',
    texto: '¿Tenés básicos que amás, pero querés que tengan más personalidad? Agregales un over.',
    medidas: ['Busto', 'Largo', 'Manga'],
    piezas: [
      { id: 'bruma', nombre: 'Bruma', foto: 'bruma', detalle: 'Red de nudos con flecos largos.', foco: '50% 12%' },
      { id: 'siena', nombre: 'Siena', foto: 'siena', detalle: 'Red suelta para llevar sobre una remera.', foco: '50% 20%' },
      { id: 'grana', nombre: 'Grana', foto: 'grana', detalle: 'Red abierta, corta, con flecos en el borde.', foco: '50% 40%' },
      { id: 'lluvia', nombre: 'Lluvia', foto: 'lluvia', detalle: 'Hebras sueltas que caen de lado a lado.', foco: '50% 45%' },
      { id: 'escarcha', nombre: 'Escarcha', medidas: ['Cadera', 'Largo'], foto: 'escarcha', detalle: 'Red brillante con flecos, para atar a la cadera.', foco: '45% 30%' },
      { id: 'laguna', nombre: 'Laguna', medidas: ['Cadera', 'Largo'], foto: 'laguna', detalle: 'Pañuelo de red, en punta y con flecos.', foco: '30% 40%' },
      { id: 'salina', nombre: 'Salina', medidas: ['Cadera', 'Largo'], foto: 'salina', detalle: 'Red anudada para llevar sobre el pantalón.', foco: '45% 40%' },
      { id: 'marea', nombre: 'Marea', foto: 'marea', detalle: 'Musculosa de red, para superponer.', foco: '50% 40%' } ] },
  { id: 'tops', nombre: 'tops', singular: 'top',
    texto: 'De día y de noche. Formales e informales.',
    medidas: ['Busto', 'Cintura', 'Largo'],
    piezas: [
      { id: 'salvia', nombre: 'Salvia', foto: 'salvia', detalle: 'Un solo hombro, terminado en punta.', foco: '50% 45%' },
      { id: 'arena', nombre: 'Arena', foto: 'arena', detalle: 'Strapless con vuelo, en franjas caladas.', foco: '40% 40%' },
      { id: 'bosque', nombre: 'Bosque', foto: 'bosque', detalle: 'De breteles, terminado en punta.', foco: '50% 45%' },
      { id: 'sol', nombre: 'Sol', foto: 'sol', detalle: 'Musculosa con volado en la cintura.', foco: '50% 45%' },
      { id: 'plata', nombre: 'Plata', foto: 'plata', detalle: 'Strapless cruzado, con caída en diagonal.', foco: '50% 50%' },
      { id: 'indigo', nombre: 'Índigo', foto: 'indigo', detalle: 'Al cuello, en dos azules y terminado en punta.', foco: '50% 50%' },
      { id: 'malva', nombre: 'Malva', foto: 'malva', detalle: 'Corto, de breteles finos.', foco: '60% 45%' } ] },
  { id: 'saquitos', nombre: 'saquitos', singular: 'saquito',
    texto: '¿Refresca un poco y querés agregar algo de personalidad? Para la oficina, la plaza o la noche: te acompaña a donde vayas.',
    medidas: ['Busto', 'Largo', 'Manga'],
    piezas: [
      { id: 'sal', nombre: 'Sal', foto: 'sal', detalle: 'Corto, con lazo adelante.', foco: '45% 45%' },
      { id: 'brote', nombre: 'Brote', foto: 'brote', detalle: 'Calado, de breteles finos, para llevar sobre una remera.', foco: '50% 50%' },
      { id: 'cacao', nombre: 'Cacao', foto: 'cacao', detalle: 'Corto y calado, se ata adelante con borlas.', foco: '50% 60%' },
      { id: 'cala', nombre: 'Cala', foto: 'cala', detalle: 'De encaje, abierto, para arriba de un vestido.', foco: '70% 30%' },
      { id: 'ola', nombre: 'Ola', foto: 'ola', detalle: 'Punto en ondas, con lazo adelante.', foco: '40% 50%' },
      { id: 'avena', nombre: 'Avena', foto: 'avena', detalle: 'Con cuello y botones.', foco: '50% 50%' },
      { id: 'noche', nombre: 'Noche', foto: 'noche', detalle: 'De breteles, se ata con un moño.', foco: '50% 60%' } ] },
  { id: 'carteras', nombre: 'carteras y estuches', singular: 'cartera',
    // dos grupos en la misma página: cada botón del título muestra lo suyo
    grupos: [{ nombre: 'carteras', texto: 'De la oficina a la playa, y de ahí a un casamiento.' }, { nombre: 'estuches', texto: 'Para la compu, para los lápices y para que los cables no anden sueltos.' }],
    medidas: ['Ancho', 'Alto', 'Manija'],
    piezas: [
      { id: 'duna', grupo: 'carteras', nombre: 'Duna', foto: 'duna', detalle: 'Cartera de hombro, trama cerrada.', foco: '50% 62%' },
      { id: 'rombo', grupo: 'carteras', nombre: 'Rombo', foto: 'rombo', detalle: 'Bolso blando, con dibujo de rombos.', foco: '50% 70%' },
      { id: 'olivo', grupo: 'carteras', nombre: 'Olivo', foto: 'olivo', detalle: 'Bolso de hombro, calado y liviano.', foco: '50% 75%' },
      { id: 'musgo', grupo: 'carteras', nombre: 'Musgo', foto: 'musgo', detalle: 'Bolso recto, con lugar para un libro.', foco: '60% 50%' },
      { id: 'lunes', grupo: 'estuches', nombre: 'Lunes', tipo: 'estuche', medidas: ['Ancho', 'Alto', 'Cantidad'], foto: 'lunes', detalle: 'Funda para la compu.', foco: '50% 75%' },
      { id: 'pluma', grupo: 'estuches', nombre: 'Pluma', tipo: 'estuche', medidas: ['Largo', 'Ancho', 'Cantidad'], foto: 'pluma', detalle: 'Estuche fino para lápices o anteojos.', foco: '50% 50%' },
      { id: 'nudo', grupo: 'estuches', nombre: 'Nudo', tipo: 'agarra cables', medidas: ['Largo', 'Ancho', 'Cantidad'], foto: 'nudo', detalle: 'Agarra cables con botón.', foco: '50% 55%' },
      { id: 'menta', grupo: 'estuches', nombre: 'Menta', tipo: 'estuche', medidas: ['Ancho', 'Alto', 'Cantidad'], foto: 'menta', detalle: 'Estuche a rayas, para el maquillaje.', foco: '55% 70%' },
      { id: 'rio', grupo: 'estuches', nombre: 'Río', tipo: 'porta botella', medidas: ['Alto', 'Diámetro', 'Cantidad'], foto: 'rio', detalle: 'Porta botella con botón, para colgar.', foco: '35% 90%' } ] },
  { id: 'centros-de-mesa', nombre: 'home decor', singular: 'centro de mesa',
    texto: 'Para la mesa de todos los días y para cuando viene gente.',
    medidas: ['Largo', 'Ancho', 'Diámetro'],
    piezas: [
      { id: 'luna', nombre: 'Luna', foto: 'luna', detalle: 'Redondo, tejido desde el centro.', foco: '50% 45%' },
      { id: 'nube', nombre: 'Nube', foto: 'nube', detalle: 'Borde ondulado, trama gruesa.', foco: '50% 45%' },
      { id: 'norte', nombre: 'Norte', foto: 'norte', detalle: 'Estrella en franjas.', foco: '50% 50%' },
      { id: 'trenza', nombre: 'Trenza', tipo: 'agarradera', medidas: ['Largo', 'Ancho', 'Cantidad'], foto: 'trenza', detalle: 'Agarradera para repasadores.', foco: '40% 40%' },
      { id: 'coral', nombre: 'Coral', tipo: 'cuenco', medidas: ['Diámetro', 'Alto', 'Cantidad'], foto: 'coral', detalle: 'Cuenco de borde ondulado, para los anillos.', foco: '45% 45%' },
      { id: 'domingo', nombre: 'Domingo', tipo: 'porta revistas', medidas: ['Ancho', 'Largo', 'Cantidad'], foto: 'domingo', detalle: 'Para colgar, con lo que estés leyendo.', foco: '45% 60%' } ] },
  { id: 'detalles', nombre: 'detalles', singular: 'detalle',
    texto: 'Pequeñas cosas para regalar o autorregalar ;)',
    medidas: ['Largo', 'Ancho', 'Cantidad'],
    piezas: [
      { id: 'alba', nombre: 'Alba', foto: 'alba', detalle: 'Vincha calada.', foco: '60% 50%' },
      { id: 'lucero', nombre: 'Lucero', foto: 'lucero', detalle: 'Estrellas para colgar de una cartera o de las llaves.', foco: '50% 45%' },
      { id: 'siesta', nombre: 'Siesta', foto: 'siesta', detalle: 'Perezoso que se abraza a lo que encuentra.', foco: '50% 45%' },
      { id: 'ambar', nombre: 'Ámbar', tipo: 'cinturón', medidas: ['Cintura', 'Ancho', 'Cantidad'], foto: 'ambar', detalle: 'Cinturón trenzado con hebilla.', foco: '55% 60%' },
      { id: 'niebla', nombre: 'Niebla', tipo: 'cinturón', medidas: ['Cintura', 'Ancho', 'Cantidad'], foto: 'niebla', detalle: 'Cinturón calado, hebilla ovalada.', foco: '62% 40%' },
      { id: 'viento', nombre: 'Viento', tipo: 'gorro', medidas: ['Contorno', 'Alto', 'Cantidad'], foto: 'viento', detalle: 'Gorro de red, liviano.', foco: '42% 25%' },
      { id: 'jazmin', nombre: 'Jazmín', tipo: 'bufandita', medidas: ['Largo', 'Ancho', 'Cantidad'], foto: 'jazmin', detalle: 'Bufandita calada con flores.', foco: '45% 50%' } ] }
];

const COLORES = [
  ['Café Noir', '#443223'], ['Clockwork', '#72583E'], ['Weathered', '#A08670'], ['Latte', '#DBC4A5'],
  ['Linen', '#FFF9F3'], ['Cedar', '#7C7960'], ['Deep Olive', '#44422D'], ['Mauve', '#755151']
];

const COLOR_PROPIO = 'Un color en mente';
const MATERIALES = ['Hilo', 'Lana', 'Recomendame vos'];
const SEXO = { Mujer: 'Estimada', 'Varón': 'Estimado', 'Prefiero no decir': 'Hola,' }; // cómo saluda la carta
// La cartelera de "Piezas en uso". Son pedidos de ejemplo: nombres y números inventados.
// Para sumar una foto: copiala en img/, agregá un renglón acá y su link en LINKS (y en PHOTOS.md).
// Si la pieza no está en productos, en vez de `pieza` va `propia` (cómo se llama) y `de` (a qué categoría se parece).
const EN_USO = [
  { foto: 'uso1', nombre: 'María', para: 'Para el día a día', pieza: 'sal', alt: 'Saquito corto claro, atado adelante' },
  { foto: 'uso2', nombre: 'Sofía', para: 'Para la playa', pieza: 'malva', alt: 'Top corto de breteles finos' },
  { foto: 'uso4', nombre: 'Camila', para: 'Para salir de noche', pieza: 'plata', alt: 'Strapless cruzado adelante' },
  { foto: 'uso5', nombre: 'Valentina', para: 'Para una merienda con amigas', propia: 'Red a medida', de: 'overcloths', alt: 'Red con cuentas sobre una musculosa blanca' },
  { foto: 'uso6', nombre: 'Lucía', para: 'Para la plaza', pieza: 'brote', alt: 'Over calado con lazo sobre una remera' },
  { foto: 'uso7', nombre: 'Martina', para: 'Para la oficina', pieza: 'sol', alt: 'Musculosa con volado abajo' },
  { foto: 'uso8', nombre: 'Olivia', para: 'Para un recital', pieza: 'salina', alt: 'Red anudada sobre un pantalón claro' },
  { foto: 'uso9', nombre: 'Renata', para: 'Para llevar la compu a la oficina', pieza: 'lunes', alt: 'Funda tejida con una compu adentro' }
];
const ASESOR = ['Que me recomiende', 'Que solo tome mi pedido'];
const HORARIOS = ['Mañana', 'Tarde', 'Noche'];

const MARCA = {
  frase: 'El punto bajo es el primero que se aprende y el que se usa para todo. A mí me lo enseñó mi abuela.',
  texto: 'Con ese punto tejo piezas a medida, para quien ama sus básicos y se cansó de verlos siempre iguales. Vos elegís el color, el hilo o la lana, y las medidas. Por eso no hay dos iguales.',
  pasos: [
    ['Elegís', 'Un modelo del catálogo, o una foto tuya de referencia.'],
    ['Completás la ficha', 'Color, material, medidas y para qué la querés.'],
    ['Hablamos', 'Ajustamos los detalles y te paso el presupuesto.'] ]
};

// De dónde salió cada foto. Se muestran en "¿Por qué punto bajo?", en "Aclaraciones importantes".
const ACLARACIONES = {
  titulo: 'Aclaraciones importantes',
  textos: [
    'Este proyecto fue creado para tener la experiencia de una página web, con un emprendimiento, una estética y una idea propia.',
    'Los derechos de autor de las fotos son de quien concierne. Dejo una lista con los links a todas las fotos utilizadas para este proyecto.',
    'Si alguna de estas fotos es tuya / If any of these pictures is yours, please contact me at <a href="https://github.com/sassi20/punto-bajo-web/issues" style="text-decoration:underline">github.com/sassi20/punto-bajo-web</a>.' ]};
const LINKS = {
  bruma: 'https://ar.pinterest.com/pin/682013937370599341/',
  siena: 'https://ar.pinterest.com/pin/682013937370598987/',
  grana: 'https://ar.pinterest.com/pin/682013937370598990/',
  lluvia: 'https://ar.pinterest.com/pin/682013937370599463/',
  salvia: 'https://ar.pinterest.com/pin/682013937370598850/',
  marea: 'https://ar.pinterest.com/pin/682013937370599380/',
  duna: 'https://ar.pinterest.com/pin/682013937370598844/',
  rombo: 'https://ar.pinterest.com/pin/682013937370598825/',
  sal: 'https://ar.pinterest.com/pin/682013937370598847/',
  cacao: 'https://ar.pinterest.com/pin/829084612698554006/', cala: 'https://ar.pinterest.com/pin/622481979776297589/', ola: 'https://ar.pinterest.com/pin/702631979403740240/', avena: 'https://ar.pinterest.com/pin/863565297334986259/', brote: 'https://ar.pinterest.com/pin/682013937370598852/',
  noche: 'https://ar.pinterest.com/pin/682013937370598842/',
  olivo: 'https://ar.pinterest.com/pin/682013937370598825/',
  musgo: 'https://ar.pinterest.com/pin/682013937370598823/',
  pluma: 'https://ar.pinterest.com/pin/682013937370598936/',
  lunes: 'https://ar.pinterest.com/pin/682013937370598802/',
  luna: 'https://ar.pinterest.com/pin/682013937370599411/',
  nube: 'https://ar.pinterest.com/pin/682013937370599413/',
  norte: 'https://ar.pinterest.com/pin/682013937370598868/',
  lucero: 'https://ar.pinterest.com/pin/682013937370598908/',
  siesta: 'https://ar.pinterest.com/pin/682013937370598927/',
  escarcha: 'https://ar.pinterest.com/pin/682013937370610399/',
  laguna: 'https://ar.pinterest.com/pin/682013937370610408/',
  jazmin: 'https://ar.pinterest.com/pin/682013937370610411/',
  menta: 'https://ar.pinterest.com/pin/682013937370610413/',
  rio: 'https://ar.pinterest.com/pin/682013937370610402/',
  ambar: 'https://ar.pinterest.com/pin/682013937370610417/',
  niebla: 'https://ar.pinterest.com/pin/682013937370610475/',
  viento: 'https://ar.pinterest.com/pin/682013937370610476/',
  coral: 'https://ar.pinterest.com/pin/682013937370610479/',
  domingo: 'https://ar.pinterest.com/pin/682013937370610481/',
  bosque: 'https://ar.pinterest.com/pin/682013937370598855/',
  sol: 'https://ar.pinterest.com/pin/682013937370598841/',
  plata: 'https://ar.pinterest.com/pin/682013937370598830/',
  salina: 'https://ar.pinterest.com/pin/682013937370599304/',
  indigo: 'https://ar.pinterest.com/pin/682013937370598889/',
  malva: 'https://ar.pinterest.com/pin/682013937370598906/',
  alba: 'https://ar.pinterest.com/pin/682013937370598985/',
  nudo: 'https://ar.pinterest.com/pin/682013937370598992/',
  trenza: 'https://ar.pinterest.com/pin/682013937370598931/',
  arena: 'https://ar.pinterest.com/pin/682013937370598829/',
  uso1: 'https://ar.pinterest.com/pin/682013937370598847/',
  uso2: 'https://ar.pinterest.com/pin/682013937370598906/',
  uso4: 'https://ar.pinterest.com/pin/682013937370598830/',
  uso5: 'https://ar.pinterest.com/pin/682013937370610406/',
  uso6: 'https://ar.pinterest.com/pin/682013937370598852/',
  uso7: 'https://ar.pinterest.com/pin/682013937370598841/',
  uso8: 'https://ar.pinterest.com/pin/682013937370599304/',
  uso9: 'https://ar.pinterest.com/pin/682013937370598802/',
  espuma: 'https://ar.pinterest.com/pin/682013937370594603/'
};
