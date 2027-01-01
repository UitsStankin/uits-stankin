import { useMediaQuery } from '@shared/lib/useMediaQuery';

/**
 * Брейкпоинт из оригинала: ниже 992px вместо навбара показывается бургер.
 * Совпадает с `lg` в index.css — оба перенесены из Bootstrap.
 */
const DESKTOP_QUERY = '(min-width: 992px)';

/**
 * Десктопная ли сейчас ширина.
 *
 * Через useSyncExternalStore, а не через слушатель resize в useEffect:
 * matchMedia дёргает подписку только при пересечении границы, а не на
 * каждый пиксель перетаскивания окна.
 *
 * Нужен именно JS, а не CSS-классы `hidden lg:block`: иначе оба меню
 * оказались бы в DOM одновременно, и скринридер читал бы всю навигацию
 * дважды.
 */
export function useIsDesktop(): boolean {
  return useMediaQuery(DESKTOP_QUERY);
}
