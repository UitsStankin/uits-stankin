const HOVER_DELAY = 60;

export function onLinkIntent(handle: (href: string) => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  function soon(event: Event) {
    clearTimeout(timer);

    const href = linkHref(event.target);
    if (href !== null) timer = setTimeout(() => handle(href), HOVER_DELAY);
  }

  function now(event: Event) {
    clearTimeout(timer);

    const href = linkHref(event.target);
    if (href !== null) handle(href);
  }

  document.addEventListener('pointerover', soon);
  document.addEventListener('focusin', soon);
  document.addEventListener('pointerdown', now);

  return () => {
    clearTimeout(timer);
    document.removeEventListener('pointerover', soon);
    document.removeEventListener('focusin', soon);
    document.removeEventListener('pointerdown', now);
  };
}

function linkHref(target: EventTarget | null): string | null {
  const link = target instanceof Element ? target.closest('a') : null;

  if (!link || link.target === '_blank' || link.hasAttribute('download')) return null;

  return link.getAttribute('href');
}
