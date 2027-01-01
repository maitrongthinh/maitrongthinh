'use client';

/**
 * The burning moss, drawn with plain WebGL2.
 *
 * Two photographs of one rock: overgrown and bare. A small heat map (160 by 90 cells,
 * kept on the CPU) says how burnt each spot is; the shader compares it with a noise
 * field, so moss gives way in clumps and the edge of the hole glows. Heat drains out by
 * itself, which is the moss growing back.
 *
 * No 3D library: this is one rectangle, two textures and a few sparks. Nothing is drawn
 * while nothing changes.
 */

const GW = 160;
const GH = 90;
/** Heat above 1 is a delay: the spot stays open this much longer before it closes. */
const MAX_HEAT = 1.55;
/** Heat lost per second. */
const COOL = 0.5;
const SPARKS = 110;

const QUAD = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  uv = vec2(p.x, 1.0 - p.y);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const ROCK = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 o;
uniform sampler2D grown, bare, heat, noise;
uniform float aspect, front, hot, boost;

void main() {
  vec4 g = texture(grown, uv);
  vec4 b = texture(bare, uv);
  vec2 h = texture(heat, uv).rg;

  vec2 q = uv * vec2(aspect, 1.0);
  float n = texture(noise, q * 0.9).r * 0.62 + texture(noise, q * 3.7 + 0.31).r * 0.38;
  n = 0.1 + 0.8 * clamp(n + (dot(g.rgb, vec3(0.33)) - 0.18) * 0.35, 0.0, 1.0);
  // Moss that stands above the bare ridge goes first, or its outline would hang in the sky.
  n *= mix(0.45, 1.0, b.a);

  // Scroll burns in from the left along a slanted front.
  float s = clamp((front - uv.x - (uv.y - 0.5) * 0.28) / 0.26 + 0.5, 0.0, 1.0);
  float t = max(h.r, s);
  float glow = max(h.g, hot * step(0.001, s) * step(s, 0.999));

  float d = t - n;
  float burnt = smoothstep(0.0, 0.05, d);
  float lit = glow * smoothstep(0.02, 0.12, t);
  // The scroll front is a much gentler slope than the edge of a hole, so the same band of
  // heat covers more of the picture; it is narrowed to keep the ember a line.
  float thin = step(h.r, s) * hot;
  float rim = exp(-d * d * mix(380.0, 2600.0, thin)) * lit;
  float halo = exp(-d * d * mix(26.0, 110.0, thin)) * lit;

  // Moss chars just before it goes.
  g.rgb *= 1.0 - 0.72 * smoothstep(-0.2, 0.0, d) * lit;
  // Fresh rock is still hot: the lava in the photograph brightens.
  float lava = clamp((b.r - b.b) * 2.2, 0.0, 1.0);
  b.rgb += b.rgb * lava * (1.5 * glow + boost);

  vec4 c = mix(g, b, burnt);
  c.rgb += (vec3(1.0, 0.44, 0.13) * rim * 1.15 + vec3(0.62, 0.15, 0.02) * halo * 0.34) * c.a;
  o = c;
}`;

const SPARK_V = `#version 300 es
in vec4 a;
out float life;
uniform float size;
void main() {
  life = a.z;
  gl_Position = vec4(a.x * 2.0 - 1.0, 1.0 - a.y * 2.0, 0.0, 1.0);
  gl_PointSize = size * a.w * (0.45 + 0.55 * a.z);
}`;

const SPARK_F = `#version 300 es
precision mediump float;
in float life;
out vec4 o;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float k = (1.0 - smoothstep(0.1, 1.0, r)) * min(1.0, life * 1.6);
  o = vec4(mix(vec3(0.8, 0.16, 0.02), vec3(1.0, 0.66, 0.3), life) * k, 0.0);
}`;

/** Tileable value noise, flattened so every grey is equally common. */
function makeNoise(size = 256) {
  const sum = new Float32Array(size * size);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let cells = 8, amp = 1; cells <= 64; cells *= 2, amp *= 0.55) {
    const grid = Float32Array.from({ length: cells * cells }, rand);
    const at = (x: number, y: number) => grid[(y % cells) * cells + (x % cells)];
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * cells;
      const iy = Math.floor(fy);
      const ty = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * cells;
        const ix = Math.floor(fx);
        const tx = (fx - ix) ** 2 * (3 - 2 * (fx - ix));
        const top = at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx;
        const low = at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx;
        sum[y * size + x] += (top * (1 - ty) + low * ty) * amp;
      }
    }
  }
  const sorted = Float32Array.from(sum).sort();
  const out = new Uint8Array(sum.length);
  const steps = Array.from({ length: 255 }, (_, i) => sorted[Math.floor(((i + 1) / 256) * sorted.length)]);
  for (let i = 0; i < sum.length; i++) {
    let lo = 0;
    let hi = 255;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (steps[mid] <= sum[i]) lo = mid + 1;
      else hi = mid;
    }
    out[i] = lo;
  }
  return out;
}

export type Brush = {
  /** Centre, 0..1 across the plate. */
  x: number;
  y: number;
  /** Radius as a share of the plate width. */
  r: number;
  /** 0 resting, 1 moving fast. */
  speed: number;
};

export type Burn = {
  /** Draws if anything moved. `front` -1 is fully overgrown, 2 fully bare. */
  frame: (dt: number, brush: Brush | null, front: number, hot: number, boost: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

/** Throws when WebGL2 is missing or the images cannot be read; the caller falls back. */
export function createBurn(
  canvas: HTMLCanvasElement,
  grown: HTMLImageElement,
  bare: HTMLImageElement,
  withSparks: boolean,
): Burn {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: true });
  if (!gl) throw new Error('no webgl2');

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || 'shader');
    }
    return p;
  };

  const rock = program(QUAD, ROCK);
  const u = (name: string) => gl.getUniformLocation(rock, name);
  const uFront = u('front');
  const uHot = u('hot');
  const uBoost = u('boost');

  const texture = (unit: number, wrap: number, min: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };

  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  [grown, bare].forEach((img, unit) => {
    texture(unit, gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
  });
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  texture(3, gl.REPEAT, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, makeNoise());
  // Left active: the heat map is the only texture that changes.
  texture(2, gl.CLAMP_TO_EDGE, gl.LINEAR);
  const pixels = new Uint8Array(GW * GH * 2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, GW, GH, 0, gl.RG, gl.UNSIGNED_BYTE, pixels);

  const aspect = grown.naturalWidth / grown.naturalHeight;
  gl.useProgram(rock);
  gl.uniform1i(u('grown'), 0);
  gl.uniform1i(u('bare'), 1);
  gl.uniform1i(u('heat'), 2);
  gl.uniform1i(u('noise'), 3);
  gl.uniform1f(u('aspect'), aspect);

  // Where there is rock: sparks come off it, not out of the sky.
  const solid = new Uint8Array(GW * GH);
  {
    const c = document.createElement('canvas');
    c.width = GW;
    c.height = GH;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(bare, 0, 0, GW, GH);
    const px = ctx.getImageData(0, 0, GW, GH).data;
    for (let i = 0; i < solid.length; i++) solid[i] = px[i * 4 + 3] > 200 ? 1 : 0;
  }

  const spark = program(SPARK_V, SPARK_F);
  const uSize = gl.getUniformLocation(spark, 'size');
  const sparks = Array.from({ length: withSparks ? SPARKS : 0 }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, age: 1, life: 1, size: 1, phase: 0,
  }));
  const points = new Float32Array(SPARKS * 4);
  const empty = gl.createVertexArray();
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points.byteLength, gl.DYNAMIC_DRAW);
  const loc = gl.getAttribLocation(spark, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);

  const heat = new Float32Array(GW * GH);
  const glow = new Float32Array(GW * GH);
  let warm = false;
  let last: Brush | null = null;
  let key = '';
  let dirty = true;
  let owed = 0;
  let next = 0;

  const emit = (x: number, y: number) => {
    const cx = Math.floor(x * GW);
    const cy = Math.floor(y * GH);
    if (!sparks.length || cx < 0 || cy < 0 || cx >= GW || cy >= GH || !solid[cy * GW + cx]) return;
    const s = sparks[next];
    next = (next + 1) % sparks.length;
    s.x = x;
    s.y = y;
    s.vx = (Math.random() - 0.4) * 0.03;
    s.vy = -0.05 - Math.random() * 0.11;
    s.age = 0;
    s.life = 0.9 + Math.random() * 1.7;
    s.size = 0.5 + Math.random() * Math.random() * 1.3;
    s.phase = Math.random() * 6.3;
  };

  const stamp = (dt: number, b: Brush) => {
    const from = last ?? b;
    const ramp = 1 - Math.exp(-dt * 8);
    const fade = 0.4 + 0.6 * b.speed;
    const ry = b.r * aspect;
    const x0 = Math.max(0, Math.floor((Math.min(from.x, b.x) - b.r) * GW));
    const x1 = Math.min(GW - 1, Math.ceil((Math.max(from.x, b.x) + b.r) * GW));
    const y0 = Math.max(0, Math.floor((Math.min(from.y, b.y) - ry) * GH));
    const y1 = Math.min(GH - 1, Math.ceil((Math.max(from.y, b.y) + ry) * GH));
    // Distance to the stretch travelled since the last frame, in units of the radius.
    const dx = (b.x - from.x) / b.r;
    const dy = (b.y - from.y) / ry;
    const len = dx * dx + dy * dy;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = ((x + 0.5) / GW - from.x) / b.r;
        const py = ((y + 0.5) / GH - from.y) / ry;
        const k = len > 0 ? Math.min(1, Math.max(0, (px * dx + py * dy) / len)) : 0;
        const d = Math.hypot(px - dx * k, py - dy * k);
        if (d >= 1) continue;
        const e = Math.min(1, (1 - d) / 0.72);
        const f = e * e * (3 - 2 * e);
        const i = y * GW + x;
        const target = f * MAX_HEAT;
        if (target > heat[i]) heat[i] += (target - heat[i]) * ramp;
        if (f * fade > glow[i]) glow[i] += (f * fade - glow[i]) * ramp;
      }
    }
    warm = true;
  };

  return {
    resize(width, height) {
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      dirty = true;
    },

    frame(dt, brush, front, hot, boost) {
      const wasWarm = warm;
      if (warm) {
        warm = false;
        for (let i = 0; i < heat.length; i++) {
          if (heat[i] > 0) {
            heat[i] = Math.max(0, heat[i] - dt * COOL);
            warm = true;
          }
          if (glow[i] > 0) glow[i] = Math.max(0, glow[i] - dt * 0.9);
        }
      }
      if (brush) {
        stamp(dt, brush);
        owed += dt * (5 + 42 * brush.speed);
      }
      last = brush;

      const nextKey = `${front.toFixed(4)}|${hot.toFixed(2)}|${boost.toFixed(2)}`;
      const moved = nextKey !== key;
      // A moving scroll front throws sparks along its whole length.
      if (moved && hot > 0.5 && front > -0.3 && front < 1.3) owed += dt * 60;
      for (; owed >= 1; owed--) {
        if (brush) {
          const a = Math.random() * 6.3;
          const r = Math.sqrt(Math.random()) * 0.75 * brush.r;
          emit(brush.x + Math.cos(a) * r, brush.y + Math.sin(a) * r * aspect);
        }
        if (moved && hot > 0.5) {
          const y = Math.random();
          emit(front - (y - 0.5) * 0.28 + (Math.random() - 0.5) * 0.16, y);
        }
      }

      let alive = 0;
      for (const s of sparks) {
        if (s.age >= s.life) continue;
        s.age += dt;
        if (s.age >= s.life) continue;
        s.x += (s.vx + Math.sin(s.age * 3.1 + s.phase) * 0.018) * dt;
        s.y += s.vy * dt;
        points.set([s.x, s.y, 1 - s.age / s.life, s.size], alive * 4);
        alive += 1;
      }

      // `wasWarm` gives the last ember one more frame, so it is cleared.
      if (!moved && !dirty && !warm && !wasWarm && !alive) return;
      key = nextKey;
      dirty = alive > 0;

      if (warm || wasWarm) {
        for (let i = 0; i < heat.length; i++) {
          pixels[i * 2] = Math.min(1, heat[i]) * 255;
          pixels[i * 2 + 1] = glow[i] * 255;
        }
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RG, gl.UNSIGNED_BYTE, pixels);
      }

      gl.disable(gl.BLEND);
      gl.useProgram(rock);
      gl.bindVertexArray(empty);
      gl.uniform1f(uFront, front);
      gl.uniform1f(uHot, hot);
      gl.uniform1f(uBoost, boost);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (alive) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(spark);
        gl.bindVertexArray(vao);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, points, 0, alive * 4);
        gl.uniform1f(uSize, Math.max(3, canvas.width / 260));
        gl.drawArrays(gl.POINTS, 0, alive);
      }
    },

    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
