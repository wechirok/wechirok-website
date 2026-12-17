import assert from 'node:assert/strict';
import { test } from 'node:test';
import { size, thermalNoise } from '../src/lib/thermal-noise.ts';

async function landscape(t, compact = false) {
  const document = new EventTarget();
  const still = new EventTarget();
  const screen = Object.assign(new EventTarget(), { matches: compact });
  const callbacks = {};
  const frames = new Map();
  let id = 0;
  let drawings = 0;
  let uploads = 0;
  let contexts = 0;
  const noop = () => {};
  const gl = {
    TRIANGLES: 4,
    POINTS: 0,
    createTexture: () => ({}),
    bindTexture: noop,
    texParameteri: noop,
    texImage2D(...args) {
      assert.equal(args[3], size);
      assert.equal(args[4], size);
      assert.equal(args[8].length, size * size);
      uploads++;
    },
    createProgram: () => ({}),
    createShader: () => ({}),
    shaderSource: noop,
    compileShader: noop,
    attachShader: noop,
    deleteShader: noop,
    linkProgram: noop,
    getProgramParameter: () => true,
    getUniformLocation: noop,
    viewport: noop,
    useProgram: noop,
    uniform2f: noop,
    uniform1f: noop,
    uniform1i: noop,
    enable: noop,
    disable: noop,
    blendFunc: noop,
    blendEquation: noop,
    isContextLost: () => false,
    drawArrays(mode, start, count) {
      assert.equal(start, 0);
      if (mode === this.TRIANGLES) drawings++;
      else assert.equal(count, screen.matches ? 140 : 320);
    },
  };
  const canvas = Object.assign(new EventTarget(), {
    getContext: () => {
      contexts++;
      return gl;
    },
    classList: { add: noop, remove: noop },
  });
  document.documentElement = Object.assign(new EventTarget(), { dataset: {} });
  document.querySelector = () => canvas;
  const observer = (name) =>
    class {
      constructor(callback) {
        callbacks[name] = callback;
      }
      observe() {}
    };
  for (const [key, value] of Object.entries({
    document,
    window: { scrollY: 0 },
    devicePixelRatio: 3,
    matchMedia: (q) => (q.includes('reduced-motion') ? still : screen),
    ResizeObserver: observer('resize'),
    IntersectionObserver: observer('intersection'),
    MutationObserver: observer('theme'),
    requestAnimationFrame(callback) {
      frames.set(++id, callback);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() =>
      original
        ? Object.defineProperty(globalThis, key, original)
        : delete globalThis[key],
    );
  }
  await import(
    `../src/scripts/landscape.ts?test=${encodeURIComponent(t.name)}`
  );
  callbacks.resize([{ contentRect: { width: 1200, height: 800 } }]);
  callbacks.intersection([{ isIntersecting: true }]);
  return {
    document,
    canvas,
    still,
    screen,
    get uploads() {
      return uploads;
    },
    get contexts() {
      return contexts;
    },
    callbacks,
    frames,
    warmup(start = 0) {
      for (let i = 1; i <= 3; i++) this.step(start + i * 16);
    },
    step(time) {
      const pending = Array.from(frames.values());
      frames.clear();
      pending.forEach((cb) => cb(time));
      return drawings;
    },
  };
}

test('landscape pauses off screen and on hidden tabs, then resumes once', async (t) => {
  const view = await landscape(t);
  const { step, frames, callbacks, document, canvas } = view;
  view.warmup();
  assert.equal(step(100), 1);
  assert.ok(canvas.width * canvas.height <= 720000);
  assert.equal(step(108), 1);
  assert.equal(step(140), 2);
  callbacks.intersection([{ isIntersecting: false }]);
  assert.equal(step(200), 2);
  assert.equal(frames.size, 0);
  document.hidden = true;
  callbacks.intersection([{ isIntersecting: true }]);
  assert.equal(step(240), 2);
  assert.equal(frames.size, 0);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  callbacks.theme();
  assert.equal(step(300), 3);
  assert.equal(frames.size, 1);
  assert.equal(view.uploads, 1);
});

test('compact rendering limits resolution and reduced motion draws once per change', async (t) => {
  const view = await landscape(t, true);
  const { canvas, step, callbacks, frames, still } = view;
  callbacks.resize([{ contentRect: { width: 412, height: 915 } }]);
  view.warmup();
  assert.equal(step(100), 1);
  assert.ok(canvas.width > 0 && canvas.height > 0);
  assert.ok(canvas.width * canvas.height <= 420000);
  assert.ok(canvas.width >= 412);
  assert.equal(step(108), 1);
  assert.equal(step(116), 2);
  still.matches = true;
  still.dispatchEvent(new Event('change'));
  assert.equal(step(150), 3);
  assert.equal(frames.size, 0);
  callbacks.theme();
  assert.equal(step(160), 4);
  assert.equal(frames.size, 0);
  still.matches = false;
  still.dispatchEvent(new Event('change'));
  assert.equal(step(180), 5);
  assert.equal(frames.size, 1);
});

test('landscape recovers after losing its graphics context', async (t) => {
  const view = await landscape(t);
  const { canvas, step, frames } = view;
  view.warmup();
  assert.equal(step(100), 1);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  assert.equal(frames.size, 0);
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  view.warmup(100);
  assert.equal(step(200), 2);
  assert.equal(frames.size, 1);
  assert.equal(view.uploads, 2);
});

test('only the home page allocates and draws the landscape', async (t) => {
  const view = await landscape(t, true);
  const { document, step, frames, callbacks } = view;
  const root = document.documentElement;
  root.dataset.page = 'projects';
  callbacks.theme();
  assert.equal(step(50), 0);
  assert.equal(view.contexts, 0);
  delete root.dataset.page;
  callbacks.theme();
  view.warmup(50);
  assert.equal(step(100), 1);
  root.dataset.page = 'work';
  callbacks.theme();
  assert.equal(frames.size, 0);
  delete root.dataset.page;
  callbacks.theme();
  assert.equal(step(200), 2);
  assert.equal(view.uploads, 1);
});

for (const [hz, fps] of [
  [60, 60],
  [90, 45],
  [120, 60],
]) {
  test(`mobile frames are evenly spaced at ${hz} Hz`, async (t) => {
    const view = await landscape(t, true);
    view.warmup();
    for (let i = 0; i <= hz; i++) {
      assert.equal(
        view.step(100 + (1000 * i) / hz),
        1 + Math.floor((i * fps) / hz),
      );
    }
    view.callbacks.resize([{ contentRect: { width: 915, height: 412 } }]);
    view.step(1120);
    assert.ok(view.canvas.width > view.canvas.height);
    assert.equal(view.uploads, 1);
  });
}

test('slow phones keep a detail floor and recover after sustained smooth frames', async (t) => {
  const view = await landscape(t, true);
  const { canvas, callbacks, step } = view;
  callbacks.resize([{ contentRect: { width: 412, height: 915 } }]);
  view.warmup();
  step(100);
  const full = canvas.width;
  step(1200);
  assert.equal(canvas.width, full);
  let now = 1200;
  for (let i = 0; i < 10; i++) step((now += 130));
  const low = canvas.width;
  assert.ok(low < full && canvas.width * canvas.height > 300000);
  for (let i = 0; i < 240; i++) step((now += 33));
  assert.equal(canvas.width, low);
  for (let i = 0; i < 380; i++) step((now += 16));
  assert.equal(canvas.width, full);
  assert.equal(view.uploads, 1);
});

test('the repeating field has no jumps across either seam', () => {
  const noise = thermalNoise();
  let result = noise.next();
  while (!result.done) result = noise.next();
  const tile = result.value;
  assert.ok(tile.every((v) => v >= 0 && v <= 1));
  assert.ok(tile.some((v) => v > 0.6) && tile.some((v) => v < 0.3));
  for (let i = 0; i < size; i++) {
    assert.ok(Math.abs(tile[i] - tile[(size - 1) * size + i]) < 0.05);
    assert.ok(Math.abs(tile[i * size] - tile[i * size + size - 1]) < 0.05);
  }
});
