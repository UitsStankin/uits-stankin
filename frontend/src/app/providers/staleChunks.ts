import { hasUnsavedChanges } from '@shared/lib';
import { isOnlyPreloading } from '@shared/lib/preloadable';

const RELOADED_AT = 'uits.reloaded-at';
const RELOAD_PAUSE = 60_000;

/** Браузеры называют сбой загрузки куска по-разному. */
export function isStaleChunkError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /dynamically imported module|importing a module script failed|unable to preload css/i.test(error.message)
  );
}

/**
 * После выкладки открытая вкладка просит куски прежней сборки, а их
 * на сервере уже нет. Помогает перезагрузка — один раз: если кусок
 * не приехал и после неё, дело не в сборке, и страница покажет отказ.
 */
export function reloadOnStaleChunk(
  reload: () => void = () => window.location.reload(),
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = sessionStorageOrNull(),
): () => void {
  function onPreloadError() {
    if (isOnlyPreloading()) return;
    // Без хранилища не узнать, что перезагрузка уже была.
    if (!storage || hasUnsavedChanges()) return;
    if (Date.now() - Number(storage.getItem(RELOADED_AT) ?? 0) < RELOAD_PAUSE) return;

    storage.setItem(RELOADED_AT, String(Date.now()));
    reload();
  }

  window.addEventListener('vite:preloadError', onPreloadError);
  return () => window.removeEventListener('vite:preloadError', onPreloadError);
}

function sessionStorageOrNull(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}
