const links = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('[data-profile-link]'),
);
let active: HTMLAnchorElement | undefined;

function closeCard() {
  active?.removeAttribute('data-profile-open');
  active = undefined;
}

function openCard(link: HTMLAnchorElement) {
  if (active !== link) closeCard();
  active = link;
  link.setAttribute('data-profile-open', '');
}

for (const link of links) {
  link.addEventListener('pointerenter', () => {
    if (document.documentElement.hasAttribute('data-hover')) openCard(link);
  });
  link.addEventListener('pointerleave', () => {
    if (active === link && !link.matches(':focus-visible')) closeCard();
  });
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) openCard(link);
  });
  link.addEventListener('blur', () => {
    if (active === link) closeCard();
  });
}

document.addEventListener('pointerdown', () => {
  if (!document.documentElement.hasAttribute('data-hover')) closeCard();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeCard();
});
