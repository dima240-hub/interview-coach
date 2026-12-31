export function isFocusFree(section: HTMLElement | null): boolean {
  const focused = document.activeElement;
  return focused === document.body || !!section?.contains(focused);
}
