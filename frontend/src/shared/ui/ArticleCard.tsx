import type { ReactNode } from 'react';

/** Карточка статьи: сама во всю колонку портала, текст — по центру, строкой удобной длины. */
export function ArticleCard({ children }: { children: ReactNode }) {
  return (
    <article className="panel p-6 md:p-8">
      <div className="mx-auto max-w-4xl">{children}</div>
    </article>
  );
}
