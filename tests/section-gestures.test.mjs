import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  attachSectionGestures,
  swipeIntent,
  WheelGesture,
  wheelPixels,
} from '../src/lib/section-gestures.ts';

test('one wheel gesture switches once, including its momentum and reversal', () => {
  const wheel = new WheelGesture();
  assert.equal(wheel.update(15, 0, true).direction, null);
  assert.equal(wheel.update(25, 30, true).direction, 1);
  for (const [delta, time] of [
    [120, 60],
    [80, 120],
    [-110, 180],
  ]) {
    assert.deepEqual(wheel.update(delta, time, true), {
      consume: true,
      direction: null,
    });
  }
  assert.equal(wheel.update(-100, 500, true).direction, -1);
});

test('reaching the bottom while scrolling requires a fresh gesture', () => {
  const wheel = new WheelGesture();
  assert.equal(wheel.update(120, 0, false).consume, false);
  assert.equal(wheel.update(120, 100, true).consume, false);
  assert.equal(wheel.update(100, 500, true).direction, 1);
});

test('reversing before the threshold discards accumulated movement', () => {
  const wheel = new WheelGesture();
  wheel.update(30, 0, true);
  assert.equal(wheel.update(-10, 30, true).direction, null);
  assert.equal(wheel.update(-35, 60, true).direction, -1);
});

test('a transition consumes wheel momentum until the next gesture', () => {
  const wheel = new WheelGesture();
  assert.equal(wheel.update(100, 0, true, true).direction, null);
  assert.equal(wheel.update(100, 100, true, false).direction, null);
  assert.equal(wheel.update(100, 500, true, false).direction, 1);
});

test('the first and last sections keep ordinary scrolling', () => {
  const wheel = new WheelGesture();
  assert.deepEqual(wheel.update(-200, 0, false), {
    consume: false,
    direction: null,
  });
  assert.deepEqual(wheel.update(0, 50, true), {
    consume: false,
    direction: null,
  });
});

test('wheel units and dominant swipe axes are normalized', () => {
  assert.equal(wheelPixels(4, 0, 24, 800), 4);
  assert.equal(wheelPixels(4, 1, 24, 800), 96);
  assert.equal(wheelPixels(1, 2, 24, 800), 800);
  assert.deepEqual(swipeIntent(-100, 10, 72), {
    direction: 1,
    axis: 'horizontal',
  });
  assert.deepEqual(swipeIntent(100, 10, 72), {
    direction: -1,
    axis: 'horizontal',
  });
  assert.deepEqual(swipeIntent(10, -100, 72), {
    direction: 1,
    axis: 'vertical',
  });
  assert.deepEqual(swipeIntent(10, 100, 72), {
    direction: -1,
    axis: 'vertical',
  });
  assert.equal(swipeIntent(70, 0, 72), null);
  assert.equal(swipeIntent(100, 100, 72), null);
});

function browser(t) {
  class Surface {
    listeners = new Map();
    parentElement = null;
    scrollTop = 0;
    scrollHeight = 0;
    clientHeight = 0;
    scrollWidth = 0;
    clientWidth = 0;
    blocked = false;
    overflowY = 'visible';
    closest() {
      return this.blocked ? this : null;
    }
    addEventListener(type, listener) {
      this.listeners.set(type, listener);
    }
    emit(type, properties) {
      const event = {
        target: this,
        cancelable: true,
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        ...properties,
      };
      this.listeners.get(type)?.(event);
      return event;
    }
  }
  const root = new Surface();
  const viewport = new Surface();
  const page = new Surface();
  page.scrollHeight = 2000;
  page.clientHeight = 800;
  const content = new Surface();
  root.parentElement = content;
  let section = 'about';
  let busy = false;
  let menu = false;
  let selection = false;
  const moves = [];
  viewport.innerHeight = 800;
  viewport.innerWidth = 390;
  viewport.getSelection = () => ({ isCollapsed: !selection });
  for (const [name, value] of Object.entries({
    Element: Surface,
    window: viewport,
    document: {
      scrollingElement: page,
      body: new Surface(),
      querySelector: () => (menu ? {} : null),
    },
    getComputedStyle: (element) => ({
      overflowX: 'visible',
      overflowY: element.overflowY,
      lineHeight: '24px',
    }),
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() =>
      original
        ? Object.defineProperty(globalThis, name, original)
        : delete globalThis[name],
    );
  }
  attachSectionGestures({
    scrollContainer: () => (content.clientHeight ? content : page),
    section: () => section,
    busy: () => busy,
    canNavigate: () => true,
    navigate: (direction, axis) => moves.push({ direction, axis }),
  });
  const point = (x, y, identifier = 1) => ({
    clientX: x,
    clientY: y,
    identifier,
  });
  const start = (x = 200, y = 300) =>
    viewport.emit('touchstart', { target: root, touches: [point(x, y)] });
  const move = (x, y, properties = {}) =>
    viewport.emit('touchmove', {
      target: root,
      touches: [point(x, y)],
      ...properties,
    });
  const end = (x, y) =>
    viewport.emit('touchend', {
      target: root,
      touches: [],
      changedTouches: [point(x, y)],
    });
  return {
    root,
    viewport,
    page,
    content,
    moves,
    point,
    start,
    move,
    end,
    busy: () => {
      busy = true;
    },
    change: () => {
      section = 'work';
    },
    menu: () => {
      menu = true;
    },
    select: () => {
      selection = true;
    },
  };
}

test('short horizontal swipes navigate from the middle of a long page', (t) => {
  const b = browser(t);
  b.page.scrollTop = 400;
  b.start();
  assert.equal(b.move(190, 301).defaultPrevented, true);
  b.end(160, 310);
  assert.deepEqual(b.moves, [{ direction: 1, axis: 'horizontal' }]);
});

test('a swipe starting in the blank viewport below the home content navigates', (t) => {
  const b = browser(t);
  b.page.scrollHeight = 800;
  const target = document.body;
  b.viewport.emit('touchstart', { target, touches: [b.point(200, 700)] });
  assert.equal(
    b.viewport.emit('touchmove', { target, touches: [b.point(200, 680)] })
      .defaultPrevented,
    true,
  );
  b.viewport.emit('touchend', {
    target,
    touches: [],
    changedTouches: [b.point(200, 620)],
  });
  assert.deepEqual(b.moves, [{ direction: 1, axis: 'vertical' }]);
});

test('a noncancelable gesture on a short home page can still navigate on release', (t) => {
  const b = browser(t);
  b.page.scrollHeight = 800;
  b.start();
  assert.equal(b.move(200, 280, { cancelable: false }).defaultPrevented, false);
  b.end(200, 230);
  assert.deepEqual(b.moves, [{ direction: 1, axis: 'vertical' }]);
});

test('initial finger jitter does not cancel the intended boundary swipe', (t) => {
  const b = browser(t);
  b.page.scrollHeight = 800;
  b.start();
  b.move(201, 302);
  b.move(200, 280);
  b.end(200, 240);
  assert.deepEqual(b.moves, [{ direction: 1, axis: 'vertical' }]);
});

test('vertical swipes inside content remain native even when they reach the bottom', (t) => {
  const b = browser(t);
  b.page.scrollTop = 400;
  b.start();
  assert.equal(b.move(200, 290).defaultPrevented, false);
  b.page.scrollTop = 1200;
  b.move(200, 200);
  b.end(200, 150);
  assert.deepEqual(b.moves, []);
});

test('short vertical swipes switch at the bottom and top', (t) => {
  const b = browser(t);
  b.page.scrollTop = 1200;
  b.start();
  b.move(200, 290);
  b.end(200, 260);
  b.page.scrollTop = 0;
  b.start();
  b.move(200, 310);
  b.end(200, 340);
  assert.deepEqual(b.moves, [
    { direction: 1, axis: 'vertical' },
    { direction: -1, axis: 'vertical' },
  ]);
});

test('mobile swipes follow the content edges while the document stays still', (t) => {
  const b = browser(t);
  b.page.scrollHeight = b.page.clientHeight;
  b.content.overflowY = 'auto';
  b.content.clientHeight = 740;
  b.content.scrollHeight = 8340;
  b.start();
  b.move(200, 320);
  b.end(200, 380);
  b.content.scrollTop = 7600;
  b.start();
  b.move(200, 280);
  b.end(200, 220);
  assert.deepEqual(b.moves, [
    { direction: -1, axis: 'vertical' },
    { direction: 1, axis: 'vertical' },
  ]);
  assert.equal(b.page.scrollTop, 0);
});

test('wheel and touch scroll inside the mobile content before switching sections', (t) => {
  const b = browser(t);
  b.page.scrollHeight = b.page.clientHeight;
  b.content.overflowY = 'auto';
  b.content.clientHeight = 740;
  b.content.scrollHeight = 8340;
  b.content.scrollTop = 7550;
  const wheel = b.viewport.emit('wheel', {
    target: b.root,
    deltaY: 100,
    deltaX: 0,
    deltaMode: 0,
  });
  assert.equal(wheel.defaultPrevented, false);
  b.start();
  assert.equal(b.move(200, 280).defaultPrevented, false);
  b.content.scrollTop = 7600;
  b.end(200, 220);
  assert.deepEqual(b.moves, []);
});

test('taps, short gestures, diagonals and canceled touches do not navigate', (t) => {
  const b = browser(t);
  b.start();
  b.end(200, 300);
  b.start();
  b.move(190, 300);
  b.end(180, 300);
  b.start();
  b.move(100, 200);
  b.end(100, 200);
  b.start();
  b.move(190, 300);
  b.viewport.emit('touchcancel', {});
  b.end(80, 300);
  assert.deepEqual(b.moves, []);
});

test('pinch gestures and noncancelable native scrolling do not navigate', (t) => {
  const b = browser(t);
  b.start();
  assert.equal(
    b.move(190, 300, { touches: [b.point(190, 300), b.point(250, 300, 2)] })
      .defaultPrevented,
    false,
  );
  b.end(80, 300);
  b.start();
  b.move(190, 300, { cancelable: false });
  b.end(80, 300);
  assert.deepEqual(b.moves, []);
});

for (const state of ['busy', 'change', 'menu', 'select']) {
  test(`a swipe is canceled when ${state} changes during it`, (t) => {
    const b = browser(t);
    b.start();
    b.move(190, 300);
    b[state]();
    b.end(80, 300);
    assert.deepEqual(b.moves, []);
  });
}

test('controls and nested scrollable content keep their own gestures', (t) => {
  const b = browser(t);
  b.root.blocked = true;
  b.start();
  b.move(80, 300);
  b.end(80, 300);
  b.root.blocked = false;
  b.root.overflowY = 'auto';
  b.root.scrollHeight = 500;
  b.root.clientHeight = 200;
  b.start();
  b.move(80, 300);
  b.end(80, 300);
  assert.deepEqual(b.moves, []);
});

test('zoom, horizontal wheel movement and controls do not change sections', (t) => {
  const b = browser(t);
  b.page.scrollTop = 1200;
  for (const properties of [
    { ctrlKey: true },
    { deltaX: 300 },
    { shiftKey: true },
  ]) {
    const event = b.viewport.emit('wheel', {
      target: b.root,
      deltaY: 100,
      deltaX: 0,
      deltaMode: 0,
      ...properties,
    });
    assert.equal(event.defaultPrevented, false);
  }
  b.root.blocked = true;
  b.viewport.emit('wheel', {
    target: b.root,
    deltaY: 100,
    deltaX: 0,
    deltaMode: 0,
  });
  assert.deepEqual(b.moves, []);
});
