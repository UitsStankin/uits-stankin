import { Suspense } from 'react';
import { Outlet } from 'react-router';

import Loader from '@shared/ui/Loader';

import { useCorpSections } from './model/useCorpSections';
import { CorpSectionNav } from './ui/CorpSectionNav';

/**
 * Каркас личного кабинета `/corp`: вкладки разделов и место под раздел.
 *
 * Внутри общего лейаута, как и админка: шапка с меню профиля нужна и здесь.
 * Вкладки и разделы занимают всю колонку портала, край у них общий.
 */
export default function CorpLayout() {
  const sections = useCorpSections();

  return (
    <div className="ym-hide-content flex w-full flex-col gap-gutter">
      <CorpSectionNav sections={sections} />
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </div>
  );
}
