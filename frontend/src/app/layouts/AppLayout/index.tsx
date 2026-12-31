import { Suspense } from 'react';
import Loader from '@shared/ui/Loader';
import { Outlet, ScrollRestoration } from 'react-router';
import { cn } from '@/shared/lib/cn';
import Header from '@widgets/Header';
import Navbar from '@widgets/Navbar';
import Footer from '@widgets/Footer';
import UnsavedChangesGuard from '@widgets/UnsavedChangesGuard';
import type { AppLayoutProps } from './AppLayout.types';

/**
 * Главный лейаут приложения — горизонтальный, как в действующем портале.
 *
 * Раскладка повторяет horizontal-layout из Angular:
 *   header-nav      логотип слева, вход справа
 *   header-navbar   горизонтальное меню          <- ниже 992px скрыто
 *   content
 *   footer
 *
 * Сайдбар убран. Он достался от заготовки шаблона Espire, а портал работает
 * на `layoutType: 'horizontal'` — вертикальное меню там не используется.
 * Вместе с ним ушли LAYOUT_WIDTHS, CONTENT_MARGINS и компактный режим.
 */
export default function AppLayout({ className }: AppLayoutProps) {
  return (
    <div
      className={cn(
        'flex min-h-screen flex-col',
        'bg-background-default',
        'text-text-default',
        'font-sans',
        className
      )}
    >
      <Header className="h-header border-b border-default" />

      <Navbar className="border-b border-default" />

      {/* flex-1 прижимает подвал к низу на коротких страницах — иначе он
          висел бы посреди экрана. */}
      <main className="flex-1 px-gutter-sm py-gutter-sm md:p-gutter">
        {/* Один контейнер с шапкой, меню и подвалом: левый край у всех общий. */}
        <div className="mx-auto w-full max-w-7xl">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <Footer />

      {/* Восстановление прокрутки. Роутер данных сам этого не делает: без
          компонента переход по ссылке сохраняет позицию скролла, и клик
          по карточке из середины ленты открывал бы статью с середины,
          а возврат «назад» бросал бы читателя в начало списка вместо того
          места, откуда он ушёл.

          Стоит на лейауте, а не на странице: касается всех страниц разом,
          и заводить его на каждой — значит однажды забыть. */}
      <ScrollRestoration />

      {/* Вопрос перед уходом с несохранённой правкой — на лейауте по той же
          причине: формы живут на многих страницах, а блокировщик переходов
          у роутера один (D-F17). */}
      <UnsavedChangesGuard />
    </div>
  );
}
