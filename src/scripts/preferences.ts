import { menuMotion } from '../lib/menu-motion';
import { getLocale, localize, setLocale } from '../lib/i18n';
import { isLocale, routeLocale } from '../lib/locales';
import { syncAddress } from '../lib/section-address';
import { withBase } from '../lib/paths';
import { canPreload } from '../lib/preload';

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function rememberPreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

let themeFrame = 0;

function setTheme(theme: 'dark' | 'light') {
  const root = document.documentElement;
  root.dataset.themeSwitching = '';
  root.dataset.theme = theme;
  cancelAnimationFrame(themeFrame);
  themeFrame = requestAnimationFrame(() => {
    themeFrame = requestAnimationFrame(() => {
      delete root.dataset.themeSwitching;
    });
  });

  const favicon = document.querySelector<HTMLLinkElement>(
    '[data-theme-favicon]',
  );
  const iconUrl =
    theme === 'light' ? favicon?.dataset.iconLight : favicon?.dataset.iconDark;
  if (favicon && iconUrl) favicon.href = iconUrl;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#121011' : '#faf8f6');
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', theme);
  const toggle = document.querySelector<HTMLButtonElement>(
    '[data-theme-toggle]',
  );
  if (toggle) {
    const next = theme === 'dark' ? 'light' : 'dark';
    const key = `preferences.${next}`;
    toggle.dataset.themeToggle = next;
    toggle.dataset.i18nAriaLabel = key;
    const label = toggle.querySelector<HTMLElement>('[data-i18n]');
    if (label) label.dataset.i18n = key;
    localize(toggle);
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    '[data-theme-choice]',
  )) {
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.themeChoice === theme),
    );
  }
}

const preferences = document.querySelector<HTMLElement>('[data-preferences]');
if (preferences) {
  const languageKey = 'wechirok.language';
  let languageChoice = readPreference(languageKey);
  let addressChoice = document.documentElement.dataset.routeLocale;
  const preferredLocale = () => {
    if (isLocale(addressChoice)) return addressChoice;
    if (isLocale(languageChoice)) return languageChoice;
    const languages = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const tag of languages) {
      const language = tag?.split('-', 1)[0]?.toLowerCase();
      if (isLocale(language)) return language;
    }
    return 'en';
  };
  const refreshLocale = () => {
    const locale = preferredLocale();
    if (locale !== getLocale()) setLocale(locale);
    syncAddress(locale);
  };
  refreshLocale();
  window.addEventListener('popstate', () => {
    addressChoice = routeLocale(location.pathname.slice(withBase().length));
    refreshLocale();
  });
  window.addEventListener('languagechange', refreshLocale);
  window.addEventListener('storage', (event) => {
    if (event.key === languageKey || event.key === null) {
      languageChoice = readPreference(languageKey);
      refreshLocale();
    }
  });
  let themeChoice: 'dark' | 'light' =
    readPreference('wechirok.theme') === 'light' ? 'light' : 'dark';
  setTheme(themeChoice);
  preferences.hidden = false;
  preferences.closest('header')?.removeAttribute('hidden');

  let closeLanguageMenu: ((restoreFocus?: boolean) => void) | undefined;
  const picker = preferences.querySelector<HTMLElement>(
    '[data-language-picker]',
  );
  const toggle = preferences.querySelector<HTMLButtonElement>(
    '[data-language-toggle]',
  );
  const menu = preferences.querySelector<HTMLElement>('[data-language-menu]');
  if (picker && toggle && menu) {
    const items = Array.from(
      menu.querySelectorAll<HTMLButtonElement>('[data-locale]'),
    );
    let menuOpen = false;
    const motion = menuMotion(menu);
    const setMenuOpen = (open: boolean) => {
      if (menuOpen === open) return;
      menuOpen = open;
      toggle.setAttribute('aria-expanded', String(open));
      motion.play(open);
    };

    const openMenu = (
      index = items.findIndex((item) => item.dataset.locale === getLocale()),
    ) => {
      if (canPreload()) {
        const sample = ['ru', 'uk'].includes(getLocale()) ? 'A' : 'Я';
        void document.fonts
          ?.load('450 1em "Source Serif 4"', sample)
          .catch(() => {});
      }
      setMenuOpen(true);
      items[Math.max(0, index)]?.focus({ preventScroll: true });
    };
    closeLanguageMenu = (restoreFocus = false) => {
      setMenuOpen(false);
      if (restoreFocus) toggle.focus({ preventScroll: true });
    };

    toggle.addEventListener('click', () => {
      if (!menuOpen) openMenu();
      else closeLanguageMenu?.();
    });
    picker.addEventListener('keydown', (event) => {
      if (
        event.target === toggle &&
        (event.key === 'ArrowDown' || event.key === 'ArrowUp')
      ) {
        event.preventDefault();
        openMenu(event.key === 'ArrowDown' ? 0 : items.length - 1);
        return;
      }
      if (!menuOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeLanguageMenu?.(true);
      } else if (event.key === 'Tab') {
        closeLanguageMenu?.(true);
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const current = items.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? items.length - 1
              : (current +
                  (event.key === 'ArrowDown' ? 1 : -1) +
                  items.length) %
                items.length;
        items[next]?.focus({ preventScroll: true });
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (event.target instanceof Node && !picker.contains(event.target))
        closeLanguageMenu?.();
    });
    picker.addEventListener('focusout', (event) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !picker.contains(event.relatedTarget)
      )
        closeLanguageMenu?.();
    });
  }

  preferences.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button');
    if (!button) return;
    const locale = button.dataset.locale;
    if (isLocale(locale)) {
      languageChoice = locale;
      addressChoice = locale;
      setLocale(locale, { animate: true });
      syncAddress(locale);
      rememberPreference(languageKey, locale);
      closeLanguageMenu?.(true);
    }
    const theme = button.hasAttribute('data-theme-toggle')
      ? themeChoice === 'dark'
        ? 'light'
        : 'dark'
      : button.dataset.themeChoice;
    if (theme !== 'dark' && theme !== 'light') return;
    if (theme === themeChoice) return;
    themeChoice = theme;
    rememberPreference('wechirok.theme', theme);
    if (
      document.startViewTransition &&
      matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      document.startViewTransition(() => setTheme(themeChoice));
    } else {
      setTheme(themeChoice);
    }
  });
}
