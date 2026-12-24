import assert from 'node:assert/strict';
import { test } from 'node:test';

async function setup(t) {
  const attributes = new Set();
  const link = Object.assign(new EventTarget(), {
    setAttribute: (name) => attributes.add(name),
    removeAttribute: (name) => attributes.delete(name),
    matches: (selector) => selector === ':focus-visible' && link.keyboard,
  });
  globalThis.document = Object.assign(new EventTarget(), {
    documentElement: {
      hasAttribute: (name) => attributes.has(name),
      toggleAttribute: (name, on) =>
        on ? attributes.add(name) : attributes.delete(name),
    },
    querySelectorAll: () => [link],
  });
  t.after(() => {
    delete globalThis.document;
  });
  const query = encodeURIComponent(t.name);
  await import(`../src/scripts/hover.ts?${query}`);
  await import(`../src/scripts/profile-cards.ts?${query}`);
  return {
    link,
    hover: () => attributes.has('data-hover'),
    preview: () => attributes.has('data-profile-open'),
    pointer(type, pointerType, buttons = 0) {
      document.dispatchEvent(
        Object.assign(new Event(type), { pointerType, buttons }),
      );
    },
  };
}

test('touch focus does not open a preview or keep a mouse hover', async (t) => {
  const { link, hover, preview, pointer } = await setup(t);
  pointer('pointerover', 'mouse');
  link.dispatchEvent(new Event('pointerenter'));
  assert.ok(hover() && preview());
  pointer('pointerover', 'touch', 1);
  pointer('pointerdown', 'touch', 1);
  link.dispatchEvent(new Event('focus'));
  pointer('pointerup', 'touch');
  document.dispatchEvent(new Event('mouseover'));
  assert.equal(hover(), false);
  assert.equal(preview(), false);
  pointer('pointermove', 'mouse');
  assert.equal(hover(), true);
});

test('keyboard previews work after a tap and dismiss on escape', async (t) => {
  const { link, preview, pointer } = await setup(t);
  pointer('pointerdown', 'touch', 1);
  link.keyboard = true;
  link.dispatchEvent(new Event('focus'));
  link.dispatchEvent(new Event('pointerleave'));
  assert.equal(preview(), true);
  document.dispatchEvent(
    Object.assign(new Event('keydown'), { key: 'Escape' }),
  );
  assert.equal(preview(), false);
});
