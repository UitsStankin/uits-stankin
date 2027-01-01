import { cn } from '@shared/lib/cn';
import { Logo } from '@shared/ui/Logo';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import { useAppStore } from '@shared/store';
import { useAuth, useLogout } from '@features/auth';
import ReadingSettings from '@features/reading-settings';
import { UniversityLogo } from './ui/UniversityLogo';
import { BurgerButton } from './ui/BurgerButton';
import { LoginLink } from './ui/LoginLink';
import { SessionSkeleton } from './ui/SessionSkeleton';
import { UserMenu } from './ui/UserMenu';
import { useDropdownState } from './model/useDropdownState';
import { LOGO_HEIGHT } from './lib/logoHeight';
import { buildProfileMenu } from './lib/profileMenu';
import type { HeaderProps } from './Header.types';

export default function Header({ className, variant = 'portal' }: HeaderProps) {
  const isMobileNavOpen = useAppStore((s) => s.isMobileNavOpen);
  const openMobileNav = useAppStore((s) => s.openMobileNav);

  return (
    <header
      className={cn(
        'sticky top-0 z-sticky h-header border-b border-default bg-white px-[8px] sm:px-gutter-sm md:px-gutter',
        className,
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center gap-[10px] sm:gap-[16px]">
        {variant === 'portal' && (
          <BurgerButton isNavOpen={isMobileNavOpen} onClick={openMobileNav} />
        )}
        <Logo className="min-h-[44px] shrink-0" emblemClassName={LOGO_HEIGHT} />
        <UniversityLogo className="border-l border-gray-300 pl-[10px] sm:pl-4" />
        <ReadingSettings />
        {variant === 'portal' && <AccountMenu />}
      </div>
    </header>
  );
}

function AccountMenu() {
  const { profile, canEdit, isLoading } = useAuth();
  const logout = useLogout();
  const menu = useDropdownState();

  const items = buildProfileMenu({ canManage: canEdit });

  // В оригинале: «Имя Фамилия», а если имени нет — логин. Склейка через
  // filter: в контракте имя и фамилия по отдельности могут быть `null`,
  // и шаблонная строка написала бы в шапке «Demo null».
  const displayName = profile
    ? [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.username
    : '';

  return (
    <>
      {/* Три состояния, а не два: «вошёл», «ещё не знаем» и «не вошёл».
          Среднее — это первые миллисекунды после перезагрузки страницы
          с сохранённым токеном. */}
      {profile ? (
        <UserMenu
          displayName={displayName}
          email={profile.email}
          avatarUrl={profile.avatarUrl}
          items={items}
          isOpen={menu.isOpen}
          onToggle={menu.toggle}
          onNavigate={menu.close}
          onLogout={logout.requestLogout}
          containerRef={menu.containerRef}
        />
      ) : isLoading ? (
        <SessionSkeleton />
      ) : (
        <LoginLink />
      )}
      {logout.isConfirming && (
        <ConfirmDialog
          title="Выйти без сохранения?"
          description="Несохранённые изменения в форме пропадут."
          confirmLabel="Выйти"
          onConfirm={logout.confirmLogout}
          onCancel={logout.cancelLogout}
        />
      )}
    </>
  );
}
