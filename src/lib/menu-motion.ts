// Reversing the same animation keeps fast open/close sequences continuous.
export function menuMotion(element: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let movement: Animation | undefined;
  let visible = !element.hidden;

  function settle(show = visible) {
    visible = show;
    if (movement) {
      movement.onfinish = null;
      movement.cancel();
      movement = undefined;
    }
    element.hidden = !visible;
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) settle();
  });

  function play(show: boolean) {
    visible = show;
    if (reduced.matches || typeof element.animate !== 'function') {
      settle();
      return;
    }
    element.hidden = false;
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
