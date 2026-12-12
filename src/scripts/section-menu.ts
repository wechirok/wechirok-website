import { menuMotion } from '../lib/menu-motion';

const navigation = document.querySelector<HTMLElement>(
  '[data-section-navigation]',
);
const toggle = navigation?.querySelector<HTMLButtonElement>(
  '[data-navigation-toggle]',
);
const links = navigation?.querySelector<HTMLElement>('[data-navigation-links]');

if (navigation && toggle && links) {
  const compact = window.matchMedia('(max-width: 760px)');
  const motion = menuMotion(links);
  let open = false;

  const setOpen = (next: boolean, restoreFocus = false) => {
    if (!compact.matches || next === open) return;
    open = next;
    links.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    motion.play(open);
    if (restoreFocus) toggle.focus({ preventScroll: true });
  };

  const updateLayout = () => {
    const focusInLinks = links.contains(document.activeElement);
    const focusOnToggle = document.activeElement === toggle;
    open = false;
    toggle.setAttribute('aria-expanded', 'false');
    links.inert = compact.matches;
    motion.settle(!compact.matches);
    if (compact.matches && focusInLinks) toggle.focus({ preventScroll: true });
    if (!compact.matches && focusOnToggle) {
      const destination =
        links.querySelector<HTMLAnchorElement>('[aria-current="page"]') ??
        links.querySelector<HTMLAnchorElement>('a');
      destination?.focus({ preventScroll: true });
    }
  };

  navigation.setAttribute('data-navigation-ready', '');
  updateLayout();
  compact.addEventListener('change', updateLayout);
  toggle.addEventListener('click', () => setOpen(!open));

  navigation.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false, true);
    }
    if (
      compact.matches &&
      event.target === toggle &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp')
    ) {
      event.preventDefault();
      setOpen(true);
      const destinations = links.querySelectorAll<HTMLAnchorElement>('a');
      const index = event.key === 'ArrowDown' ? 0 : destinations.length - 1;
      destinations[index]?.focus({ preventScroll: true });
    }
  });

  links.addEventListener('click', (event) => {
    if (
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.target instanceof Element &&
      event.target.closest('a')
    )
      setOpen(false, true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Node && !navigation.contains(event.target))
      setOpen(false);
  });
  navigation.addEventListener('focusout', (event) => {
    if (
      !(event.relatedTarget instanceof Node) ||
      !navigation.contains(event.relatedTarget)
    )
      setOpen(false);
  });
}
