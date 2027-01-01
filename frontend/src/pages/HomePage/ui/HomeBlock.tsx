import EditLink from '@shared/ui/EditLink';
import { Suspense } from 'react';

import { preloadable } from '@shared/lib/preloadable';

import type { HomeBlockState } from '../model/useHomeContent';

const Markdown = preloadable(() => import('@shared/ui/Markdown'));

interface HomeBlockProps {
  block: HomeBlockState;
  /** Куда форме блока вернуться после сохранения. */
  returnTo: string;
}

/**
 * Редактируемый блок главной — `home-before` или `home-after`.
 *
 * Чистый: получает разобранное состояние и рисует его. Решение «рисовать
 * или нет» принято в модели, здесь только исполняется.
 *
 * Пустой блок посетителю не рисуется **вовсе** — ни карточки, ни отступа.
 * Белый прямоугольник с надписью «раздел пока не заполнен» на главной
 * сообщал бы посетителю о внутренней кухне портала то, что ему знать
 * незачем; у страницы, в отличие от раздела из F-23, собственного адреса
 * у блока нет, и пустое место здесь честнее подписи.
 *
 * Заполняется пустой блок из админки, раздел «Разделы сайта».
 *
 * Карточка та же, что у статьи новости (`panel`, те же
 * отступы): фон портала серый, и текст, положенный прямо на него,
 * выглядел бы потерянным куском вёрстки.
 */
export function HomeBlock({ block, returnTo }: HomeBlockProps) {
  const { text, editHref } = block;

  if (text !== null) {
    return (
      <>
        {/* Строкой над карточкой — так же, как у редактируемого раздела
            (`widgets/EditableSection`). */}
        {editHref && (
          <div className="flex justify-end">
            <EditLink to={editHref} returnTo={returnTo}>
              Править блок
            </EditLink>
          </div>
        )}

        <section className="panel p-6 md:p-8">
          <Suspense fallback={null}>
            <Markdown text={text} />
          </Suspense>
        </section>
      </>
    );
  }

  return null;
}
