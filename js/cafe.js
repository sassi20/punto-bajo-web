// Mueve la foto de la espuma como si alguien revolviera el café, muy despacio.
// Si el navegador no puede, queda la foto quieta.
function moverCafe(lienzo) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const gl = lienzo.getContext('webgl', { antialias: false });
  if (!gl) return () => {};
  const VERT = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;varying vec2 u;uniform sampler2D foto;uniform float t,ra,rf;
    void main(){
      vec2 q=u; 
      if(ra>rf){q.y=(q.y-.5)*rf/ra+.5;}else{q.x=(q.x-.5)*ra/rf+.5;}
      q=(q-.5)*.82+.5;
      vec2 c=q-vec2(.56,.5);
      float g=.34*sin(t*.11)*exp(-dot(c,c)*5.);
      c=mat2(cos(g),-sin(g),sin(g),cos(g))*c; q=c+vec2(.56,.5);
      q+=.016*vec2(sin(q.y*7.+t*.23)+.6*sin(q.y*13.-t*.17),cos(q.x*6.-t*.19)+.6*cos(q.x*11.+t*.13));
      gl_FragColor=texture2D(foto,q);
    }`;
  const armar = (tipo, codigo) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, armar(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, armar(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const lugar = (n) => gl.getUniformLocation(prog, n);
  let seguir = true,
    cuadro = 0;
  const foto = new Image();
  foto.onload = () => {
    if (!seguir) return;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto);
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1f(lugar('rf'), foto.width / foto.height);
    const inicio = performance.now();
    const pintar = (ahora) => {
      if (!seguir) return;
      const dpr = Math.min(devicePixelRatio || 1, 1.5),
        w = Math.round(lienzo.clientWidth * dpr),
        h = Math.round(lienzo.clientHeight * dpr);
      if (lienzo.width !== w || lienzo.height !== h) {
        lienzo.width = w;
        lienzo.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform1f(lugar('ra'), w / h);
      gl.uniform1f(lugar('t'), (ahora - inicio) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      lienzo.classList.add('viva');
      cuadro = requestAnimationFrame(pintar);
    };
    cuadro = requestAnimationFrame(pintar);
  };
  foto.src = window.ESPUMA;
  return () => {
    seguir = false;
    cancelAnimationFrame(cuadro);
  };
}
