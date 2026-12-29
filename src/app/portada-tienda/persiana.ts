// Persiana metálica dibujada con WebGL: metal, pintura y luz que sale de la tienda.
const VERTICES = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAGMENTOS = `
precision highp float;
uniform vec2 uTam;       // tamaño en pixeles
uniform vec2 uFoco;      // linterna del puntero
uniform float uSube;     // 0 cerrada, 1 abierta
uniform float uTiempo;
uniform float uLama;     // alto de cada lama
uniform sampler2D uPintura;

float azar(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y);
}
vec3 foco(vec3 p, vec3 n, vec3 pos, vec3 color, float alcance, vec3 base, float brillo){
  vec3 d = pos - p; float r = length(d); d /= r;
  float cae = 1. / (1. + pow(r / alcance, 2.) * 3.);
  float dif = max(dot(n, d), 0.);
  float esp = pow(max(dot(n, normalize(d + vec3(0,0,1))), 0.), 46.) * brillo;
  return color * cae * (base * dif + esp);
}

void main(){
  vec2 px = gl_FragCoord.xy;
  float H = uTam.y, W = uTam.x;
  float borde = uSube * H * 1.05;
  vec2 s = vec2(px.x, px.y - borde);
  float abierto = smoothstep(0., .03, uSube);
  float apaga = 1. - smoothstep(.42, 1., uSube);
  vec3 calido = vec3(1., .80, .42);

  // Rayos que salen del hueco hacia la calle.
  vec2 origen = vec2(W * .5, -H * .55);
  float ang = atan(px.x - origen.x, px.y - origen.y);
  float rayos = ruido(vec2(ang * 16. + uTiempo * .25, uTiempo * .35)) * .65 + ruido(vec2(ang * 41. - uTiempo * .3, 7.)) * .35;
  rayos = smoothstep(.25, .85, rayos);
  float lejos = exp(-max(s.y, 0.) / (H * (.10 + uSube * .85)));
  float haz = lejos * (.4 + rayos * 1.7) * abierto * apaga;

  if (s.y < 0.) {
    float a = clamp(apaga * abierto, 0., 1.);
    float velo = a * mix(1., .55 + rayos * .5, smoothstep(.1, .5, uSube));
    gl_FragColor = vec4(mix(calido, vec3(1.), .5) * velo, velo * velo);
    return;
  }

  // Relieve de las lamas.
  float f = fract(s.y / uLama), id = floor(s.y / uLama);
  vec3 n = normalize(vec3((ruido(vec2(px.x * .004, id * 3.)) - .5) * .10, (f - .5) * 1.5, 1.));
  float junta = smoothstep(0., .10, f) * smoothstep(1., .955, f);

  vec4 pintura = texture2D(uPintura, vec2(px.x / W, s.y / H));
  vec3 base = mix(vec3(.74, .085, .035), pow(pintura.rgb / max(pintura.a, .001), vec3(2.)), pintura.a);
  float mugre = ruido(vec2(px.x * .012, s.y * .0022)) * .6 + ruido(vec2(px.x * .09, s.y * .006)) * .4;
  base *= .74 + .36 * mugre;
  float raya = smoothstep(.985, 1., ruido(vec2(px.x * .03, s.y * .9))) + smoothstep(.93, 1., ruido(px * vec2(.018, .05) + 40.)) * .5;
  base = mix(base, vec3(.42, .43, .45), clamp(raya, 0., .65));
  base *= mix(.25, 1., smoothstep(0., .22, f));

  float zocalo = 1. - step(uLama * .62, s.y);
  base = mix(base, vec3(.10, .105, .12), zocalo);
  if (zocalo > .5) { n = normalize(vec3(0., (s.y / (uLama * .62) - .5) * .9, 1.)); junta = 1.; }

  vec3 p = vec3(px, 0.);
  vec3 col = base * vec3(.055, .065, .10);
  col += foco(p, n, vec3(W * .22, H * 1.10, H * .42), vec3(1., .80, .55) * .62, H * .75, base, .22);
  col += foco(p, n, vec3(W * .78, H * 1.10, H * .42), vec3(1., .80, .55) * .62, H * .75, base, .22);
  col += foco(p, n, vec3(uFoco, H * .24), vec3(1., .95, .84) * 2.4, H * .40, base, .38);
  col *= mix(.16, 1., junta);

  // Luz rasante que sube por la persiana desde el hueco.
  float subida = exp(-s.y / (H * (.05 + uSube * .5))) * abierto * (apaga * .8 + .2);
  col += (base * 2.4 + .10) * calido * subida * (.28 + 1.9 * max(-n.y, 0.)) * junta;
  col += calido * haz;

  col = 1. - exp(-col * 1.35);
  col = pow(col, vec3(1. / 1.9)) + (azar(px + uTiempo) - .5) * .018;
  gl_FragColor = vec4(col, 1.);
}`;

export class Persiana {
  private gl: WebGLRenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private pintura: WebGLTexture;
  private escala = 1;

  constructor(private lienzo: HTMLCanvasElement) {
    const gl = lienzo.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) throw new Error('WebGL no disponible');
    this.gl = gl;

    const programa = gl.createProgram()!;
    for (const [tipo, texto] of [
      [gl.VERTEX_SHADER, VERTICES],
      [gl.FRAGMENT_SHADER, FRAGMENTOS],
    ] as const) {
      const parte = gl.createShader(tipo)!;
      gl.shaderSource(parte, texto);
      gl.compileShader(parte);
      gl.attachShader(programa, parte);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(programa) ?? 'Error en la persiana');
    }
    gl.useProgram(programa);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(programa, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(programa, 'a'), 2, gl.FLOAT, false, 0, 0);

    for (const nombre of ['uTam', 'uFoco', 'uSube', 'uTiempo', 'uLama']) {
      this.u[nombre] = gl.getUniformLocation(programa, nombre);
    }
    this.pintura = gl.createTexture()!;
  }

  ajustar() {
    const { clientWidth: w, clientHeight: h } = this.lienzo;
    this.escala = Math.min(devicePixelRatio || 1, 1.5);
    this.lienzo.width = Math.round(w * this.escala);
    this.lienzo.height = Math.round(h * this.escala);
    this.gl.viewport(0, 0, this.lienzo.width, this.lienzo.height);
    this.pintarRotulo(w, h);
  }

  // El nombre de la tienda va pintado sobre el metal, como en una persiana real.
  private pintarRotulo(w: number, h: number) {
    const c = document.createElement('canvas');
    c.width = this.lienzo.width;
    c.height = this.lienzo.height;
    const x = c.getContext('2d')!;
    x.scale(this.escala, this.escala);
    x.textAlign = 'center';

    const movil = w < 760;
    const ancho = w * (movil ? 0.9 : 0.92);
    const alto = h * (movil ? 0.2 : 0.29);
    let y = h * (movil ? 0.08 : 0.06);
    for (const [texto, color] of [
      ['FICHA', '#fff4dc'],
      ['EXTRA', '#ffc414'],
    ]) {
      x.font = '100px "Dela Gothic One"';
      const m = x.measureText(texto);
      const letra = m.actualBoundingBoxAscent;
      x.save();
      x.translate(w / 2, y + alto);
      x.scale(ancho / m.width, alto / letra);
      x.fillStyle = color;
      x.fillText(texto, 0, 0);
      x.restore();
      y += alto + h * 0.025;
    }

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.pintura);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
  }

  dibujar(sube: number, foco: { x: number; y: number }, tiempo: number) {
    const { gl, u, lienzo } = this;
    gl.uniform2f(u['uTam'], lienzo.width, lienzo.height);
    gl.uniform2f(u['uFoco'], foco.x * lienzo.width, (1 - foco.y) * lienzo.height);
    gl.uniform1f(u['uSube'], sube);
    gl.uniform1f(u['uTiempo'], tiempo % 1000);
    gl.uniform1f(u['uLama'], (lienzo.height / this.escala > 700 ? 46 : 38) * this.escala);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
