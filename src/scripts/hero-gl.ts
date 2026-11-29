// "From drawing to building": renders the hero footage through a Sobel edge filter so Atlanta
// looks like a live line drawing, and a red scan line turns it back into the real city.
// progress 0 = all drawing, 1 = all photo. Throws if WebGL is unavailable so the caller can
// fall back to the plain <video>.

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform sampler2D tex;
uniform vec2 res;
uniform vec2 texRes;
uniform float prog;
uniform float dpr;
uniform vec3 ink;
uniform vec3 lineCol;
uniform vec3 scanCol;
uniform vec3 lens; // x, y in 0-1 (v space), radius in px (0 = off)

float lum(vec2 uv) { return dot(texture2D(tex, uv).rgb, vec3(0.299, 0.587, 0.114)); }

vec2 cover(vec2 uv) {
  float rs = res.x / res.y;
  float rt = texRes.x / texRes.y;
  vec2 s = rs > rt ? vec2(1.0, rt / rs) : vec2(rs / rt, 1.0);
  return (uv - 0.5) * s + 0.5;
}

void main() {
  vec2 uv = cover(v);
  uv.y = 1.0 - uv.y;
  vec2 px = 1.0 / texRes;

  float tl = lum(uv + px * vec2(-1.0, -1.0));
  float tc = lum(uv + px * vec2( 0.0, -1.0));
  float tr = lum(uv + px * vec2( 1.0, -1.0));
  float ml = lum(uv + px * vec2(-1.0,  0.0));
  float mr = lum(uv + px * vec2( 1.0,  0.0));
  float bl = lum(uv + px * vec2(-1.0,  1.0));
  float bc = lum(uv + px * vec2( 0.0,  1.0));
  float br = lum(uv + px * vec2( 1.0,  1.0));
  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
  float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;
  float edge = smoothstep(0.10, 0.42, length(vec2(gx, gy)));

  vec3 photo = texture2D(tex, uv).rgb;

  // CAD grid: minor every 56 css px, major every 5 cells
  float cell = 56.0 * dpr;
  vec2 g = mod(gl_FragCoord.xy, cell);
  vec2 G = mod(gl_FragCoord.xy, cell * 5.0);
  float minor = (g.x < dpr || g.y < dpr) ? 1.0 : 0.0;
  float major = (G.x < dpr || G.y < dpr) ? 1.0 : 0.0;
  // ink lines on paper (uniform names kept: ink = paper background, lineCol = pencil)
  vec3 drawing = mix(ink, lineCol, clamp(edge * 0.92 + minor * 0.05 + major * 0.09, 0.0, 1.0));

  // The scan front runs on a slight diagonal (top leads); the real city is left behind it.
  float d = v.x * 0.86 + (1.0 - v.y) * 0.14;
  float front = mix(-0.08, 1.08, prog);
  float built = 1.0 - smoothstep(front - 0.035, front + 0.035, d);
  // cursor lens: the real city shows through a circle around the pointer
  float dl = length((v - lens.xy) * res);
  float lensM = lens.z > 0.0 ? 1.0 - smoothstep(lens.z - 1.5 * dpr, lens.z, dl) : 0.0;
  float ring = lens.z > 0.0 ? exp(-pow((dl - lens.z) / (1.6 * dpr), 2.0)) : 0.0;
  built = max(built, lensM);
  vec3 col = mix(drawing, photo, built);
  float on = step(0.0005, prog) * step(prog, 0.9995);
  float core = exp(-pow((d - front) * 520.0, 2.0));
  float glow = exp(-pow((d - front) * 70.0, 2.0));
  col = mix(col, scanCol, clamp(core + glow * 0.28, 0.0, 1.0) * on);
  col = mix(col, scanCol, ring);

  vec2 q = v - 0.5;
  col *= 1.0 - dot(q, q) * 0.12 * built;
  gl_FragColor = vec4(col, 1.0);
}`;

const hex = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Horizontal position (0–1 of the width) where the scan line crosses the top edge. */
export const scanTopX = (prog: number) => (-0.08 + 1.16 * prog) / 0.86;

type Source = HTMLVideoElement | HTMLImageElement;
type RVFCVideo = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number };

export class HeroGL {
  private gl: WebGLRenderingContext;
  private prog = 0;
  private running = false;
  private raf = 0;
  private dirty = true;
  private everyFrame = false;
  private visible = true;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex: WebGLTexture;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private source!: Source;
  /** True on software rendering (no GPU): callers should avoid animating video through it. */
  software = false;
  private lastDrawn = -1;

  constructor(private canvas: HTMLCanvasElement, source: Source) {
    const gl = canvas.getContext('webgl', {
      alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    this.software = /swiftshader|llvmpipe|software|basic render/i.test(renderer);

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'link');
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of ['tex', 'res', 'texRes', 'prog', 'dpr', 'ink', 'lineCol', 'scanCol', 'lens']) this.u[name] = gl.getUniformLocation(program, name);
    gl.uniform3fv(this.u.ink, hex('#FAF9F6'));
    gl.uniform3fv(this.u.lineCol, hex('#16171A'));
    gl.uniform3fv(this.u.scanCol, hex('#FFC524'));
    gl.uniform3f(this.u.lens, 0, 0, 0);

    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([250, 249, 246]));
    gl.uniform2f(this.u.texRes, 1, 1);
    gl.uniform1i(this.u.tex, 0);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); });
    this.io.observe(canvas);
    this.setSource(source);
    this.resize();
  }

  /** Switch what is drawn (e.g. to the poster when the video cannot play). */
  setSource(source: Source) {
    this.source = source;
    this.dirty = true;
    this.everyFrame = false;
    if (source instanceof HTMLVideoElement) {
      const v = source as RVFCVideo;
      if (v.requestVideoFrameCallback) {
        const onFrame = () => {
          if (this.source !== v) return;
          this.dirty = true;
          if (this.running && this.visible) this.draw();
          v.requestVideoFrameCallback!(onFrame);
        };
        v.requestVideoFrameCallback(onFrame);
        this.frameDriven = true;
      } else {
        this.everyFrame = true;
      }
      v.addEventListener('loadeddata', () => { this.dirty = true; this.draw(); }, { once: true });
    } else if (!source.complete) {
      source.addEventListener('load', () => { this.dirty = true; this.draw(); }, { once: true });
    }
    this.draw();
  }

  private frameDriven = false;

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    const scale = Math.min(1, 1920 / w);
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.gl.uniform2f(this.u.res, this.canvas.width, this.canvas.height);
    this.gl.uniform1f(this.u.dpr, dpr * scale);
    this.draw();
  }

  private sourceReady() {
    const s = this.source;
    return s instanceof HTMLVideoElement ? s.readyState >= 2 && s.videoWidth > 0 : s.complete && s.naturalWidth > 0;
  }

  private upload() {
    if (!this.sourceReady()) return;
    const gl = this.gl;
    const s = this.source;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s);
    const w = s instanceof HTMLVideoElement ? s.videoWidth : s.naturalWidth;
    const h = s instanceof HTMLVideoElement ? s.videoHeight : s.naturalHeight;
    gl.uniform2f(this.u.texRes, w, h);
    this.dirty = false;
  }

  draw() {
    if (this.dirty || this.everyFrame) this.upload();
    this.gl.uniform1f(this.u.prog, this.prog);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    this.lastDrawn = this.prog;
  }

  /** Fallback when requestVideoFrameCallback is missing: redraw at about 30 fps. */
  private loop = () => {
    cancelAnimationFrame(this.raf);
    if (!this.running || !this.visible || this.frameDriven) return;
    let t = 0;
    const tick = (now: number) => {
      if (!this.running || !this.visible) return;
      if (now - t > 32) { t = now; this.draw(); }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  };

  /** Show the photo through a circle at (x, y) in CSS px from the canvas' top-left; r = 0 hides it. */
  setLens(x: number, y: number, r: number) {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    const k = this.canvas.width / w;
    this.gl.uniform3f(this.u.lens, x / w, 1 - y / h, r * k);
    this.draw();
  }

  setProgress(p: number) {
    this.prog = Math.min(1, Math.max(0, p));
    if (this.prog !== this.lastDrawn) this.draw();
  }

  /** Redraw every frame (while the video plays). */
  start() { this.running = true; this.loop(); }
  /** Stop the frame loop; the last frame stays on screen and scroll still redraws it. */
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.draw(); }

  get hasFrame() { return this.sourceReady(); }
}
