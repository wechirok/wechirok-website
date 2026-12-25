let menuFontsReady = !document.fonts;
if (document.fonts) {
  const load = (sample: string) =>
    document.fonts.load('400 17px "Noto Sans"', sample);
  void Promise.all([load('A'), load('Я')]).then(
    () => {
      menuFontsReady = true;
    },
    () => {
      menuFontsReady = false;
    },
  );
}

export function menuMotion(element: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let movement: Animation | undefined;
  let visible = !element.hidden;
  settle();
  element.hidden = false;

  function settle(layoutVisible?: boolean) {
    visible = layoutVisible ?? visible;
    if (movement) {
      movement.onfinish = null;
      movement.cancel();
      movement = undefined;
    }
    element.inert = !visible;
    element.style.visibility = visible ? '' : 'hidden';
    if (!visible || layoutVisible !== undefined)
      element.style.removeProperty('font-family');
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) settle();
  });

  function play(show: boolean) {
    if (show === visible) return;
    visible = show;
    element.inert = !show;
    if (show && !movement && !menuFontsReady) {
      element.style.fontFamily = 'sans-serif';
    }
    if (reduced.matches || typeof element.animate !== 'function') {
      settle();
      return;
    }
    element.style.visibility = '';
    if (movement) {
      movement.reverse();
      return;
    }
    movement = element.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: show ? 300 : 220,
      easing: 'cubic-bezier(0.3, 0.1, 0.25, 1)',
      fill: 'both',
      direction: show ? 'normal' : 'reverse',
    });
    movement.onfinish = () => settle();
  }

  return { play, settle };
}
