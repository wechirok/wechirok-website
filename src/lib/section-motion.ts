import type { GestureAxis } from './section-gestures';

// Each piece is animated once. In particular, never blur the entire project list.
function visiblePieces(panel: HTMLElement, extras: HTMLElement[]) {
  const pieces = panel.matches('.welcome')
    ? panel.children
    : panel.querySelectorAll(
        'h1, .section-prose p, .section-lead, .project-card, .translation-card, .text-row, .toolkit h2, .toolkit-columns',
      );
  return [...pieces, ...extras].filter((element) => {
    const rect = element.getBoundingClientRect();
    return rect.height && rect.bottom > -40 && rect.top < innerHeight + 40;
  });
}

function frame(element: Element) {
  const { opacity, transform, filter } = getComputedStyle(element);
  return { opacity, transform, filter };
}

// A scroll reset can move the grid by several screens. Only switch
// coordinates while the grid is invisible. The lights fade independently.
function moveBackdrop(
  element: HTMLElement,
  before: DOMRect,
  opacity: number,
  goingHome: boolean,
) {
  const after = element.getBoundingClientRect();
  const shift = before.top - after.top;
  const timing = { duration: 650, easing: 'ease-in-out' };
  if (!shift) {
    if (opacity === 1) return;
    return element.animate(
      [{ opacity }, { opacity: goingHome ? 0 : 1 }],
      timing,
    );
  }
  const pinned = { transform: `translateY(${shift}px)` };
  if (goingHome || after.bottom <= 0) {
    // On the way home CSS already fades both lights to zero.
    return element.animate(
      [
        { ...pinned, opacity },
        { ...pinned, opacity: goingHome ? opacity : 0 },
      ],
      timing,
    );
  }
  if (before.bottom <= 0)
    return element.animate([{ opacity: 0 }, { opacity: 1 }], timing);
  return element.animate(
    [
      { ...pinned, opacity },
      { ...pinned, opacity: 0, offset: 0.5 },
      { transform: 'none', opacity: 0, offset: 0.5 },
      { transform: 'none', opacity: 1 },
    ],
    timing,
  );
}

export function sectionMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)');
  const backdrop = document.querySelector<HTMLElement>('.section-backdrop');
  let backdropMotion: Animation | undefined;
  const active = new Map<Element, Animation>();
  const leaving = new Set<HTMLElement>();

  const release = () => {
    for (const element of leaving) {
      element.hidden = true;
      element.inert = false;
      element.removeAttribute('data-leaving');
      element.style.removeProperty('top');
      element.style.removeProperty('left');
      element.style.removeProperty('width');
    }
    leaving.clear();
  };
  const settle = () => {
    backdropMotion?.cancel();
    backdropMotion = undefined;
    for (const animation of active.values()) animation.cancel();
    active.clear();
    release();
  };
  reduced.addEventListener('change', settle);

  function transition(
    previous: HTMLElement,
    next: HTMLElement,
    outgoing: HTMLElement[],
    incoming: HTMLElement[],
    switchPage: () => void,
    direction: number,
    axis: GestureAxis,
  ) {
    // Reversing mid-flight starts at the displayed frame, including a partial fade.
    const interrupted = new Map<Element, Keyframe>();
    for (const element of active.keys())
      interrupted.set(element, frame(element));
    const oldBackdrop = backdrop?.getBoundingClientRect();
    const opacity =
      backdropMotion && backdrop
        ? Number(getComputedStyle(backdrop).opacity)
        : 1;
    settle();

    const small = compact.matches;
    const distance = small ? 20 : 32;
    const offset = (pixels: number) =>
      axis === 'horizontal'
        ? `translate3d(${pixels}px, 0, 0)`
        : `translate3d(0, ${pixels}px, 0)`;
    const departing = visiblePieces(previous, outgoing);
    const starts = departing.map((el) => interrupted.get(el) ?? frame(el));
    const boxes = [previous, ...outgoing].map((element) => ({
      element,
      rect: element.getBoundingClientRect(),
    }));

    // Pin the old view before changing scroll position or document height.
    for (const { element, rect } of boxes) {
      leaving.add(element);
      element.inert = true;
      element.setAttribute('data-leaving', '');
      element.style.top = `${rect.top}px`;
      element.style.left = `${rect.left}px`;
      element.style.width = `${rect.width}px`;
    }
    switchPage();
    const arriving = visiblePieces(next, incoming);

    if (backdrop && oldBackdrop) {
      backdropMotion = moveBackdrop(
        backdrop,
        oldBackdrop,
        opacity,
        next.matches('.welcome'),
      );
    }

    const play = (
      element: Element,
      frames: Keyframe[],
      options: KeyframeAnimationOptions,
    ) => {
      const animation = element.animate(frames, { ...options, fill: 'both' });
      active.set(element, animation);
      return { element, animation };
    };
    const leavingHome = previous.matches('.welcome');
    const exitDuration = leavingHome ? (small ? 170 : 210) : small ? 260 : 330;
    const exit = departing.map((el, i) =>
      play(
        el,
        [
          starts[i]!,
          el.matches('footer')
            ? { opacity: 0 }
            : {
                opacity: 0,
                transform: offset(-direction * distance),
                filter: small ? 'blur(1.5px)' : 'blur(3px)',
              },
        ],
        {
          duration: exitDuration,
          easing: leavingHome
            ? 'cubic-bezier(0.32, 0.08, 0.34, 1)'
            : 'ease-in-out',
        },
      ),
    );

    // Keep the welcome timing and let the longer section exits clear the title.
    const lead = leavingHome
      ? small
        ? 65
        : 85
      : Math.round(exitDuration * 0.4);
    const entry = arriving.map((el, i) => {
      const resume = interrupted.get(el);
      // When the user changes direction, skip the initial wait for the old title.
      const delay = resume
        ? 0
        : (interrupted.size ? 0 : lead) + Math.min(i, 4) * (small ? 20 : 28);
      const start = el.matches('footer')
        ? { opacity: 0 }
        : { opacity: 0, transform: offset(direction * distance) };
      return play(el, [resume ?? start, { offset: 1 }], {
        duration: small ? 310 : 390,
        delay,
        easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)',
      });
    });

    // A cancelled batch belongs to a previous navigation and must not hide its replacement.
    const finish = async (
      batch: ReturnType<typeof play>[],
      done?: () => void,
    ) => {
      await Promise.allSettled(
        batch.map(({ animation }) => animation.finished),
      );
      if (
        batch.some(
          ({ element, animation }) => active.get(element) !== animation,
        )
      )
        return;
      done?.();
      for (const { element, animation } of batch) {
        active.delete(element);
        animation.cancel();
      }
    };
    if (exit.length) void finish(exit, release);
    else release();
    void finish(entry);
  }

  return {
    transition,
    settle,
    enabled: () =>
      !reduced.matches && typeof Element.prototype.animate === 'function',
    busy: () => active.size > 0,
  };
}
