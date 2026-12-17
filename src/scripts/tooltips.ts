// ResizeObserver runs after layout, including when a hidden section opens.
// Measure all the anchors before moving any labels to avoid forced reflows.
const tooltips = document.querySelectorAll<HTMLElement>(
  '.profile-preview, .project-action > .tooltip-label',
);
const gutter = 18;

function align() {
  const right = document.documentElement.clientWidth - gutter;
  const offsets = new Map<HTMLElement, number>();
  for (const tooltip of tooltips) {
    const anchor = tooltip.parentElement;
    const width = tooltip.offsetWidth;
    if (!anchor || !width) continue;
    const left = anchor.getBoundingClientRect().left;
    offsets.set(
      tooltip,
      Math.max(gutter - left, Math.min(0, right - width - left)),
    );
  }
  for (const [tooltip, offset] of offsets) {
    tooltip.style.left = `${offset}px`;
  }
}

if (tooltips.length) {
  const sizes = new ResizeObserver(align);
  sizes.observe(document.documentElement);
  for (const tooltip of tooltips) {
    sizes.observe(tooltip);
    if (tooltip.parentElement) sizes.observe(tooltip.parentElement);
  }
}
