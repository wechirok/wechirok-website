// Adapted from Tjabooo/tjabo.dev, components/HeroCanvas.js (a27e125).
// Copyright (c) 2026 Oliver (Tjabooo). MIT license in public/tjabo-MIT.txt.

export const vertex = `#version 300 es
out vec2 vUv;
void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}`;

export const field = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHeat;
uniform float uScroll;
uniform bool uLight;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
const mat2 R = mat2(1.6, 1.2, -1.2, 1.6);
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = R * p; a *= 0.5; }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 uv = vUv;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 m = vec2(uMouse.x * aspect, uMouse.y);
  float t = uTime * 0.05;

  // cursor heat: a soft bump that bends the field and shimmers
  vec2 dm = p - m;
  float heat = exp(-dot(dm, dm) * 7.0) * uHeat;

  vec2 q = p * 1.35 + vec2(0.0, -t * 2.2 - uScroll * 0.9);
  vec2 w = vec2(fbm(q + vec2(0.0, t)), fbm(q + vec2(5.2, 1.3) - t * 0.7));
  q += (w - 0.5) * 1.6;
  q += dm * heat * 0.9 + vec2(0.0, sin(uTime * 3.0 + p.x * 40.0) * 0.004 * heat);
  float f = fbm(q * 1.25 + vec2(t * 0.4, -t * 1.6));

  // heat rises from the bottom edge
  float base = 1.0 - smoothstep(-0.15, 1.15, uv.y + (f - 0.5) * 0.45);
  float h = clamp(base * base * 1.15 + heat * 0.55, 0.0, 1.0);

  // isotherms: thin glowing contour lines of the field
  float v = f * 11.0 + base * 3.0;
  float d = abs(fract(v) - 0.5) / max(fwidth(v), 1e-3);
  float line = 1.0 - smoothstep(0.0, 1.6, d);
  float major = 1.0 - smoothstep(0.0, 2.2, abs(fract(v / 4.0) - 0.5) / max(fwidth(v / 4.0), 1e-3));

  vec3 bg = uLight ? vec3(250,248,246) / 255.0 : vec3(18,16,17) / 255.0;
  vec3 deep = uLight ? vec3(1.0, 0.80, 0.76) : vec3(0.24, 0.055, 0.065);
  vec3 ember = uLight ? vec3(-0.36,-0.83,-0.81) : vec3(1.0,0.16,0.12);
  vec3 flare = uLight ? vec3(-0.24,-0.78,-0.76) : vec3(1.0,0.36,0.29);
  vec3 col = mix(bg, deep, h * 0.85);
  col += ember * smoothstep(0.5, 1.0, f) * h * 0.35;
  col += mix(ember, flare, h) * line * (0.05 + h * 0.5);
  col += flare * major * h * h * 0.35;
  col += flare * heat * 0.08;

  // Keep the text legible in the centre-left of the viewport.
  float calm = smoothstep(0.16, 0.65, uv.y) * (1.0 - smoothstep(0.38, 0.95, uv.x));
  float vig = 1.0 - 0.45 * length((uv - vec2(0.55,0.4)) * vec2(1.0,1.2));
  outColor = vec4(mix(bg, col, vig * (1.0 - calm * 0.68)), 1.0);
}`;

export const embers = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHeat;
uniform float uPx;
out float vAlpha;
out float vHot;
float h(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float id = float(gl_VertexID);
  float speed = mix(0.035, 0.12, h(id + 1.7));
  float life = fract(uTime * speed + h(id + 3.1));
  float x = h(id + 7.3);
  float y = -0.05 + life * 1.1;
  x += sin(uTime * mix(0.5, 1.4, h(id + 9.1)) + id) * 0.018 * life + sin(y * 6.0 + id) * 0.01;
  float aspect = uRes.x / uRes.y;
  vec2 dm = vec2((x - uMouse.x) * aspect, y - uMouse.y);
  float r = length(dm);
  vec2 push = (dm / max(r, 1e-3)) * 0.05 * uHeat * exp(-r * r * 30.0);
  x += push.x / aspect;
  y += push.y + 0.03 * uHeat * exp(-r * r * 12.0);
  gl_Position = vec4(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);
  float big = pow(h(id + 5.5), 6.0);
  gl_PointSize = (1.2 + big * 4.5) * uPx * (1.0 - life * 0.5);
  vHot = h(id + 2.2);
  vAlpha = smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.55, 1.0, life)) * mix(0.35, 1.0, h(id + 4.4));
}`;

export const points = `#version 300 es
precision mediump float;
uniform bool uLight;
in float vAlpha;
in float vHot;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = 1.0 - smoothstep(0.0, 0.5, d);
  vec3 c = uLight ? vec3(0.22,0.83,0.85) : mix(vec3(1.0,0.13,0.09), vec3(1.0,0.65,0.55), vHot);
  outColor = vec4(c * a * vAlpha, a * vAlpha);
}`;
