// El abecedario pixelado de la marca. Cada # es un cuadradito, como en un diagrama de crochet.
const LETRAS = {
  a: ['', '', '.###.', '....#', '.####', '#...#', '.####'],
  b: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.'],
  c: ['', '', '.###', '#...', '#...', '#...', '.###'],
  d: ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####'],
  e: ['', '', '.###.', '#...#', '#####', '#....', '.####'],
  h: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#'],
  i: ['#', '', '#', '#', '#', '#', '#'],
  j: ['..#', '', '..#', '..#', '..#', '..#', '..#', '..#', '##.'],
  l: ['#.', '#.', '#.', '#.', '#.', '#.', '.#'],
  m: ['', '', '######.', '#..#..#', '#..#..#', '#..#..#', '#..#..#'],
  n: ['', '', '####.', '#...#', '#...#', '#...#', '#...#'],
  o: ['', '', '.###.', '#...#', '#...#', '#...#', '.###.'],
  p: ['', '', '####.', '#...#', '#...#', '#...#', '####.', '#....', '#....'],
  q: ['', '', '.####', '#...#', '#...#', '#...#', '.####', '....#', '....#'],
  r: ['', '', '#.##', '##..', '#...', '#...', '#...'],
  s: ['', '', '.####', '#....', '.###.', '....#', '####.'],
  t: ['#..', '#..', '###', '#..', '#..', '#..', '.##'],
  u: ['', '', '#...#', '#...#', '#...#', '#...#', '.####'],
  v: ['', '', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  z: ['', '', '#####', '...#.', '..#..', '.#...', '#####'],
  y: ['', '', '#...#', '#...#', '#...#', '#...#', '.####', '....#', '.###.'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
};

// Devuelve el dibujo de una palabra. Con "tejer", los cuadraditos aparecen en orden,
// una hilera de ida y la siguiente de vuelta, como se teje.
function palabra(texto, { tejer = false } = {}) {
  let x = 0;
  const puntos = [];
  for (const letra of texto) {
    if (letra === ' ') {
      x += 3;
      continue;
    }
    const forma = LETRAS[letra],
      ancho = Math.max(...forma.map((f) => f.length));
    forma.forEach((fila, y) => [...fila].forEach((c, i) => c === '#' && puntos.push([x + i, y])));
    x += ancho + 1;
  }
  const w = x - 1,
    h = /[pjqy]/.test(texto) ? 9 : 7;
  const entera = `<path d="${puntos.map(([px, py]) => `M${px} ${py}h1.02v1.02h-1.02z`).join('')}"/>`;
  let dibujo = entera;
  if (tejer) {
    dibujo =
      puntos
        .map(([px, py]) => {
          const paso = py * w + (py % 2 ? w - px : px);
          return `<rect x="${px}" y="${py}" width="1.05" height="1.05" style="animation-delay:${(0.5 + (paso / (w * h)) * 1.5).toFixed(3)}s"/>`;
        })
        .join('') + entera;
  }
  return `<svg class="palabra${tejer ? ' tejer' : ''}" role="img" aria-label="${texto}" viewBox="0 0 ${w} ${h}" style="--w:${w};--h:${h}">${dibujo}</svg>`;
}
