export function scrollPageToTop(): void {
  const run = () => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.querySelectorAll<HTMLElement>('.overflow-y-auto').forEach((el) => {
        if (
          (el.classList.contains('fixed') && el.classList.contains('inset-0')) ||
          el.dataset.scrollReset === 'true'
        ) {
          el.scrollTop = 0;
        }
      });
    } catch {
      // ignore
    }
  };

  run();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(run);
  }
}
