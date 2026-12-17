import assert from 'node:assert/strict';
import { test } from 'node:test';

test('a late font never replaces text during an open menu', async (t) => {
  const cyrillic = Promise.withResolvers();
  const reduced = Object.assign(new EventTarget(), { matches: false });
  const fonts = {
    load: (_, sample) =>
      sample === 'Я' ? cyrillic.promise : Promise.resolve(),
  };
  globalThis.document = { fonts };
  globalThis.matchMedia = () => reduced;
  t.after(() => {
    delete globalThis.document;
    delete globalThis.matchMedia;
  });
  const { menuMotion } = await import('../src/lib/menu-motion.ts');
  let animation;
  const menu = {
    hidden: true,
    style: {
      removeProperty(name) {
        if (name === 'font-family') delete this.fontFamily;
      },
    },
    animate() {
      animation = { cancel() {}, reverse() {} };
      return animation;
    },
  };
  const motion = menuMotion(menu);
  assert.equal(menu.hidden, false);
  assert.equal(menu.inert, true);
  assert.equal(menu.style.visibility, 'hidden');

  motion.play(true);
  assert.equal(menu.inert, false);
  assert.equal(menu.style.fontFamily, 'sans-serif');
  cyrillic.resolve();
  await new Promise((resolve) => setImmediate(resolve));
  animation.onfinish();
  assert.equal(menu.style.fontFamily, 'sans-serif');

  motion.play(false);
  assert.equal(menu.inert, true);
  animation.onfinish();
  assert.equal(menu.style.visibility, 'hidden');
  motion.play(true);
  assert.equal(menu.style.fontFamily, undefined);
  const opening = animation;
  motion.play(false);
  assert.equal(animation, opening);
  reduced.matches = true;
  reduced.dispatchEvent(new Event('change'));
  assert.equal(menu.style.visibility, 'hidden');
  motion.play(true);
  assert.equal(menu.style.visibility, '');
  assert.equal(menu.inert, false);
});
