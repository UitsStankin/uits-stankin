import { DEFAULT_AVATAR_URL } from '@shared/config/avatar';

import type { Contributor } from '../lib/contributors';

interface ContributorCardProps {
  contributor: Contributor;
}

export function ContributorCard({ contributor }: ContributorCardProps) {
  const { name, role, photo } = contributor;

  return (
    <article className="flex h-full flex-col items-center gap-3 rounded bg-white p-5 text-center shadow-sm">
      <img
        src={photo?.src ?? DEFAULT_AVATAR_URL}
        alt=""
        aria-hidden
        width={photo?.width ?? 300}
        height={photo?.height ?? 300}
        loading="lazy"
        decoding="async"
        className="h-28 w-28 shrink-0 rounded-full object-cover"
      />

      {/* h2, а не h3, как в карточках ППС и УВП: те лежат в `entities`
          и не знают, на какой глубине их поставят, — здесь карточка своя
          у страницы, и между ней и `h1` нет ничего. Размер задаёт токен
          `text-h5`, так что от соседних списков она не отличается. */}
      <h2 className="text-h5 text-text-heading">{name}</h2>

      <p className="text-base text-text-muted">{role}</p>
    </article>
  );
}
