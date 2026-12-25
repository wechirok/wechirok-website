import { finishLocaleTransitions } from '../lib/locale-transition';
import { sectionMotion } from '../lib/section-motion';
import {
  attachSectionGestures,
  type GestureAxis,
} from '../lib/section-gestures';
import { getLocale, updatePageMetadata } from '../lib/i18n';
import { addressSection, syncAddress } from '../lib/section-address';
import { canPreload } from '../lib/preload';
import './tooltips';

interface TransitionOptions {
  axis?: GestureAxis;
  focus?: boolean;
  animate?: boolean;
  scroll?: 'top' | 'bottom';
}

const root = document.querySelector<HTMLElement>('[data-personal-space]');
const stage = root?.querySelector<HTMLElement>('[data-space-stage]');
const homeButton = root?.querySelector<HTMLAnchorElement>('[data-home]');
const footer = document.querySelector<HTMLElement>('.site-footer');
const content = document.querySelector<HTMLElement>('.page-content');

function scrollContainer() {
  return content?.clientHeight ? content : document.documentElement;
}

function scrollToEdge(edge: 'top' | 'bottom') {
  const page = scrollContainer();
  page.scrollTo({
    top: edge === 'bottom' ? page.scrollHeight : 0,
    behavior: 'instant',
  });
}

document.querySelector('.skip-link')?.addEventListener('click', (event) => {
  const main = document.getElementById('main');
  if (!main) return;
  event.preventDefault();
  main.focus({ preventScroll: true });
  scrollToEdge('top');
});

if (root && stage && homeButton) {
  const panels = new Map(
    Array.from(root.querySelectorAll<HTMLElement>('[data-panel]')).map(
      (panel) => [panel.dataset.panel!, panel],
    ),
  );
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-section]'),
  );
  const motion = sectionMotion();
  let entryTimer: number | undefined;
  let entryLink: HTMLAnchorElement | undefined;
  const clearEntry = () => {
    window.clearTimeout(entryTimer);
    entryLink?.removeAttribute('data-entry-active');
    entryTimer = undefined;
    entryLink = undefined;
  };
  const highlightEntry = (link: HTMLAnchorElement, duration = 450) => {
    clearEntry();
    entryLink = link;
    link.setAttribute('data-entry-active', '');
    entryTimer = window.setTimeout(clearEntry, duration);
  };
  let current = document.documentElement.dataset.page ?? 'home';
  const markCurrent = () => {
    for (const link of links) {
      if (link.dataset.section === current)
        link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  };
  markCurrent();
  const sectionOrder = Array.from(panels.keys());

  const startProjectRow = (edge: 'top' | 'bottom') => {
    const panel = panels.get('projects');
    if (!panel) return;
    const cards = Array.from(
      panel.querySelectorAll('.project-card, .translation-card'),
    );
    const count = matchMedia('(min-width: 760px)').matches ? 2 : 1;
    const row = edge === 'bottom' ? cards.slice(-count) : cards.slice(0, count);
    for (const card of row) {
      for (const image of card.querySelectorAll('img[loading="lazy"]')) {
        image.setAttribute('loading', 'eager');
      }
    }
  };
  const prepareProjects = () => {
    if (current !== 'projects' && canPreload()) startProjectRow('top');
  };

  const show = (
    name: string,
    {
      focus = true,
      animate = true,
      scroll = 'top',
      axis = 'vertical',
    }: TransitionOptions = {},
  ) => {
    const next = panels.get(name);
    if (!next || name === current) return;
    clearEntry();
    finishLocaleTransitions();
    const previous = panels.get(current)!;
    const direction = Math.sign(
      sectionOrder.indexOf(name) - sectionOrder.indexOf(current),
    );
    const outgoing: HTMLElement[] = [];
    const incoming: HTMLElement[] = [];
    if (name === 'home') outgoing.push(homeButton);
    if (current === 'home') incoming.push(homeButton);
    if (footer && current === 'about') outgoing.push(footer);
    if (footer && name === 'about') incoming.push(footer);

    if (name === 'projects') startProjectRow(scroll);
    const switchPage = () => {
      next.hidden = false;
      for (const element of incoming) element.hidden = false;
      current = name;
      if (name === 'home') {
        delete document.documentElement.dataset.page;
        next.setAttribute('data-returning', '');
      } else {
        document.documentElement.dataset.page = name;
      }
      markCurrent();
      updatePageMetadata();
      if (focus) {
        next.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
        scrollToEdge(scroll);
      }
    };
    if (animate && motion.enabled()) {
      motion.transition(
        previous,
        next,
        outgoing,
        incoming,
        switchPage,
        direction,
        axis,
      );
    } else {
      motion.settle();
      previous.hidden = true;
      for (const element of outgoing) element.hidden = true;
      switchPage();
    }
    const activeLink = links.find(
      (link) =>
        link.classList.contains('navigation-button') &&
        link.dataset.section === name,
    );
    if (activeLink) highlightEntry(activeLink);
  };

  const navigate = (name: string, options?: TransitionOptions) => {
    syncAddress(getLocale(), name);
    show(name, options);
  };
  attachSectionGestures({
    scrollContainer,
    section: () => current,
    busy: motion.busy,
    canNavigate: (direction) =>
      !!sectionOrder[sectionOrder.indexOf(current) + direction],
    navigate: (direction, axis) => {
      const name = sectionOrder[sectionOrder.indexOf(current) + direction];
      if (!name) return;
      navigate(name, {
        axis,
        scroll: axis === 'vertical' && direction < 0 ? 'bottom' : 'top',
      });
    },
  });
  for (const link of links) {
    if (link.dataset.section === 'projects') {
      link.addEventListener('pointerenter', prepareProjects);
      link.addEventListener('focus', prepareProjects);
    }
    link.addEventListener('click', (event) => {
      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        !event.altKey &&
        event.button === 0
      ) {
        event.preventDefault();
        navigate(link.dataset.section!);
      }
    });
  }
  window.addEventListener('popstate', () => show(addressSection()));
  window.addEventListener('hashchange', () => {
    syncAddress(getLocale());
    show(addressSection());
  });
  document.addEventListener('localechange', motion.settle);
  show(addressSection(), { focus: false, animate: false });
}
