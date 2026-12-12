import assert from 'node:assert/strict';
import { test } from 'node:test';

async function landscape(t, compact = false) {
  const document = new EventTarget();
  const still = new EventTarget();
  const callbacks = {};
  const frames = new Map();
  let id = 0;
  let drawings = 0;
  const noop = () => {};
  const gl = {
    TRIANGLES: 4,
    POINTS: 0,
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
      else assert.equal(count, compact ? 140 : 320);
    },
  };
  const canvas = Object.assign(new EventTarget(), {
    getContext: () => gl,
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
    matchMedia: (q) =>
      q.includes('reduced-motion') ? still : { matches: compact },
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
    callbacks,
    frames,
    step(time) {
      const pending = Array.from(frames.values());
      frames.clear();
      pending.forEach((cb) => cb(time));
      return drawings;
    },
  };
}

test('landscape pauses off screen and on hidden tabs, then resumes once', async (t) => {
  const { step, frames, callbacks, document, canvas } = await landscape(t);
  assert.ok(canvas.width * canvas.height <= 560000);
  assert.equal(step(100), 1);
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
});

test('compact rendering limits resolution and reduced motion draws once per change', async (t) => {
  const { canvas, step, callbacks, frames, still } = await landscape(t, true);
  assert.ok(canvas.width > 0 && canvas.height > 0);
  assert.ok(canvas.width * canvas.height <= 200000);
  assert.equal(step(100), 1);
  assert.equal(step(116), 1);
  still.matches = true;
  still.dispatchEvent(new Event('change'));
  assert.equal(step(150), 2);
  assert.equal(frames.size, 0);
  callbacks.theme();
  assert.equal(step(160), 3);
  assert.equal(frames.size, 0);
  still.matches = false;
  still.dispatchEvent(new Event('change'));
  assert.equal(step(180), 4);
  assert.equal(frames.size, 1);
});

test('landscape recovers after losing its graphics context', async (t) => {
  const { canvas, step, frames } = await landscape(t);
  assert.equal(step(100), 1);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  assert.equal(frames.size, 0);
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  assert.equal(step(200), 2);
  assert.equal(frames.size, 1);
});
