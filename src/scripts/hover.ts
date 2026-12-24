const root = document.documentElement;

function updateHover(event: PointerEvent) {
  const hover =
    event.pointerType === 'mouse' ||
    (event.pointerType === 'pen' && event.buttons === 0);
  if (root.hasAttribute('data-hover') === hover) return;
  root.toggleAttribute('data-hover', hover);
  if (hover) document.removeEventListener('pointermove', updateHover);
  else document.addEventListener('pointermove', updateHover, { passive: true });
}

document.addEventListener('pointerover', updateHover, true);
document.addEventListener('pointerdown', updateHover, true);
