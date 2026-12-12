import { destinations } from '../data/section-navigation';
import { isLocale, localeSegment, type Locale } from './locales';
import { withBase } from './paths';

function legacySection() {
  const hash = location.hash.slice(1);
  if (['home', 'links', 'profiles'].includes(hash)) return 'home';
  return destinations.find(({ name }) => name === hash)?.name;
}

export function addressSection() {
  const path = location.pathname
    .slice(withBase().length)
    .split('/')
    .filter(Boolean);
  return (
    legacySection() ??
    destinations.find(({ name }) => name === path.at(-1))?.name ??
    'home'
  );
}

// Only an explicit section change creates a new history entry. Changing language,
// opening an old bookmark and restoring browser history all reuse the current one.
export function syncAddress(locale: Locale, destination?: string) {
  const prefix = withBase(localeSegment(locale) + '/');
  if (!destination) {
    for (const link of document.querySelectorAll<HTMLAnchorElement>(
      'a[data-local-path]',
    )) {
      link.href = prefix + link.dataset.localPath;
    }
  }
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!canonical) return;

  const section = destination ?? addressSection();
  const suffix = section === 'home' ? '' : section + '/';
  const path = prefix + suffix;
  const hash = destination || legacySection() ? '' : location.hash;
  if (location.pathname !== path || location.hash !== hash) {
    const url = path + location.search + hash;
    if (destination) history.pushState(null, '', url);
    else history.replaceState(history.state, '', url);
  }

  canonical.href = new URL(path, canonical.href).href;
  document
    .querySelector('meta[property="og:url"]')
    ?.setAttribute('content', canonical.href);
  for (const alternate of document.querySelectorAll<HTMLLinkElement>(
    'link[hreflang]',
  )) {
    const language = alternate.hreflang;
    const folder = isLocale(language) ? localeSegment(language) + '/' : '';
    alternate.href = new URL(withBase(folder + suffix), canonical.href).href;
  }
}
