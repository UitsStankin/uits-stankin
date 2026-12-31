import { Menu } from 'lucide-react';

interface BurgerButtonProps {
  isNavOpen: boolean;
  onClick: () => void;
}

/**
 * Кнопка мобильного меню. Видна только ниже 992px — на десктопе её место
 * занимает горизонтальный навбар.
 */
export function BurgerButton({ isNavOpen, onClick }: BurgerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Открыть меню"
      aria-expanded={isNavOpen}
      className="grid h-[44px] w-[40px] shrink-0 place-items-center rounded text-gray-900 transition-colors hover:bg-gray-200 lg:hidden"
    >
      <Menu size={24} aria-hidden />
    </button>
  );
}
