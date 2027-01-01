/**
 * Индикатор загрузки для Suspense-границ.
 *
 * Перенесён без изменений из app/routes/index.tsx: конфиг роутинга
 * не должен объявлять компоненты (react-refresh/only-export-components),
 * а место переиспользуемого примитива — в shared/ui.
 */
export default function Loader() {
  return <div role="status" aria-label="Загрузка" className="panel grid gap-3 p-5">
    <div aria-hidden="true" className="h-4 w-1/3 rounded bg-gray-300 motion-safe:animate-pulse" />
    <div aria-hidden="true" className="h-3 w-5/6 rounded bg-gray-200 motion-safe:animate-pulse" />
  </div>;
}
