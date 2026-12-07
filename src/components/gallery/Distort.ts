/**
 * One shared WebGL2 canvas that follows whichever gallery image is hovered and
 * re-renders it with a cursor-driven liquid distortion. Created lazily on first hover,
 * so pages that never hover never pay for a context.
 */

const VERT = `#version 300 es
in vec2 p;
out vec2 vUv;
void main(){ vUv = p * .5 + .5; vUv.y = 1. - vUv.y; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 o;
uniform sampler2D tex;
uniform vec2 mouse;     // 0..1 in card space
uniform vec2 vel;       // smoothed pointer velocity
uniform float hover;    // 0..1
uniform float time;
uniform vec2 cover;     // uv scale for object-fit: cover
uniform float zoom;
void main(){
  vec2 uv = (vUv - .5) * cover / zoom + .5;
  vec2 d = vUv - mouse;
  float dist = length(d * vec2(1.6, 1.));
  float bulge = smoothstep(.45, 0., dist) * hover;
  float wave = sin(dist * 26. - time * 3.) * .006 * bulge;
  vec2 push = -d * bulge * .09 + vel * bulge * .35 + wave;
  vec2 ca = vel * bulge * .6 + d * bulge * .006;
  float r = texture(tex, uv + push + ca).r;
  float g = texture(tex, uv + push).g;
  float b = texture(tex, uv + push - ca).b;
  vec3 col = vec3(r, g, b);
  // warm the highlights slightly toward gold where the cursor is
  col = mix(col, col * vec3(1.08, 1.0, .86), bulge * .6);
  o = vec4(col, 1.);
}`;

type Target = { el: HTMLElement; img: HTMLImageElement };

export class Distorter {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private tex: WebGLTexture;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private target: Target | null = null;
  private mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  private vel = { x: 0, y: 0 };
  private hover = 0;
  private hoverTarget = 0;
  private raf = 0;
  private start = performance.now();
  private textures = new WeakMap<HTMLImageElement, boolean>();

  static create(): Distorter | null {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    return new Distorter(canvas, gl);
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    Object.assign(canvas.style, { position: "fixed", left: "0", top: "0", pointerEvents: "none", zIndex: "5", opacity: "0", transition: "opacity .4s" });
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.prog = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const n of ["tex", "mouse", "vel", "hover", "time", "cover", "zoom"]) this.u[n] = gl.getUniformLocation(prog, n);

    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  enter(el: HTMLElement, img: HTMLImageElement) {
    if (!img.complete || !img.naturalWidth) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    this.textures.set(img, true);
    this.target = { el, img };
    this.hoverTarget = 1;
    this.canvas.style.opacity = "1";
    if (!this.raf) this.loop();
  }

  move(e: PointerEvent) {
    if (!this.target) return;
    const r = this.target.el.getBoundingClientRect();
    this.mouse.tx = (e.clientX - r.left) / r.width;
    this.mouse.ty = (e.clientY - r.top) / r.height;
  }

  leave() {
    this.hoverTarget = 0;
    this.canvas.style.opacity = "0";
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const t = this.target;
    if (!t) return;
    const gl = this.gl;
    const r = t.el.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    Object.assign(this.canvas.style, { width: `${r.width}px`, height: `${r.height}px`, transform: `translate3d(${r.left}px, ${r.top}px, 0)` });
    gl.viewport(0, 0, w, h);

    const px = this.mouse.x, py = this.mouse.y;
    this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.12;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.12;
    this.vel.x += ((this.mouse.x - px) - this.vel.x) * 0.2;
    this.vel.y += ((this.mouse.y - py) - this.vel.y) * 0.2;
    this.hover += (this.hoverTarget - this.hover) * 0.08;

    const imgAspect = t.img.naturalWidth / t.img.naturalHeight;
    const boxAspect = r.width / r.height;
    const cover = boxAspect > imgAspect ? [1, imgAspect / boxAspect] : [boxAspect / imgAspect, 1];

    gl.uniform1i(this.u.tex, 0);
    gl.uniform2f(this.u.mouse, this.mouse.x, this.mouse.y);
    gl.uniform2f(this.u.vel, this.vel.x, this.vel.y);
    gl.uniform1f(this.u.hover, this.hover);
    gl.uniform1f(this.u.time, (performance.now() - this.start) / 1000);
    gl.uniform2f(this.u.cover, cover[0], cover[1]);
    gl.uniform1f(this.u.zoom, 1.06);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (this.hoverTarget === 0 && this.hover < 0.01) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.target = null;
    }
  };

  destroy() {
    cancelAnimationFrame(this.raf);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.canvas.remove();
  }
}
