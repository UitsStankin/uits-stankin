import type { ReactNode } from 'react';

/** Карточка статьи: сама во всю колонку портала, текст — по центру, строкой удобной длины. */
export function ArticleCard({ children }: { children: ReactNode }) {
  return (
    <article className="rounded bg-white p-6 shadow-sm md:p-8">
      <div className="mx-auto max-w-4xl">{children}</div>
    </article>
  );
}
