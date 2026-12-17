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
  link.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') openCard(link);
  });
  link.addEventListener('pointerleave', () => {
    if (active === link && document.activeElement !== link) closeCard();
  });
  link.addEventListener('focus', () => openCard(link));
  link.addEventListener('blur', () => {
    if (active === link && !link.matches(':hover')) closeCard();
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeCard();
});
