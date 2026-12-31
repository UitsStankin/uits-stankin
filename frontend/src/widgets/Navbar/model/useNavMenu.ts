import { useEffect, useRef, useState } from 'react';

/**
 * Какая цепочка разделов меню раскрыта.
 *
 * Состояние хранится одним массивом ключей от верхнего уровня вглубь:
 * `['about', 'about/employee']` — открыт раздел «О кафедре», а в нём вылет
 * «Сотрудники кафедры».
 *
 * Раньше каждый NavDropdown держал в себе, кто из его детей раскрыт, и
 * состояние было размазано по дереву. Одним массивом проще: закрыть всё —
 * это одна операция, а не обход, и компоненты становятся чистыми.
 *
 * Отвечает только за то, ЧТО открыто. Когда открывать — дело useHoverIntent.
 */
export function useNavMenu() {
  const [openPath, setOpenPath] = useState<readonly string[]>([]);
  const containerRef = useRef<HTMLElement | null>(null);

  /** Открыт ли `key` на глубине `depth`. */
  const isOpen = (key: string, depth: number) => openPath[depth] === key;

  /**
   * Открыть `key` на глубине `depth`, отбросив всё, что было глубже.
   * `null` — закрыть этот уровень и всё под ним.
   */
  const setOpenAt = (depth: number, key: string | null) => {
    setOpenPath((prev) =>
      key === null ? prev.slice(0, depth) : [...prev.slice(0, depth), key]
    );
  };

  const closeAll = () => setOpenPath([]);

  // Клик мимо меню закрывает его. Слушатель вешается только когда есть что
  // закрывать — постоянно висящий обработчик на документе не нужен.
  useEffect(() => {
    if (openPath.length === 0) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) closeAll();
    };
    // Меню, открытое мышью, фокуса не держит, и своей клавиши у него нет.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !containerRef.current?.contains(document.activeElement)) closeAll();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openPath.length, closeAll]);

  return { openPath, isOpen, setOpenAt, closeAll, containerRef };
}
