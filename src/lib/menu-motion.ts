// Track both subsets explicitly. A mixed-script check can report the Latin
// face as ready while the Cyrillic file is still in flight.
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

// Reversing the same animation keeps fast open/close sequences continuous.
export function menuMotion(element: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let movement: Animation | undefined;
  let visible = !element.hidden;
  // Keep the two small, absolutely positioned menus laid out between opens.
  // The initial hidden attribute still works before scripts take over.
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
    // Keep an early tap on a slow connection from swapping fonts mid-slide.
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
    movement = element.animate(
      [
        { opacity: 0, transform: 'translateY(-8px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      {
        duration: show ? 300 : 220,
        easing: 'cubic-bezier(0.3, 0.1, 0.25, 1)',
        fill: 'both',
        direction: show ? 'normal' : 'reverse',
      },
    );
    movement.onfinish = () => settle();
  }

  return { play, settle };
}
