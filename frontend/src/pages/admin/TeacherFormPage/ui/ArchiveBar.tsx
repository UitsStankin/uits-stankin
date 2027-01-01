import { Archive, ArchiveRestore } from 'lucide-react';

import { Button } from '@shared/ui/Button';

interface ArchiveBarProps {
  archived: boolean;
  onArchive: () => void;
  onUnarchive: () => void;
  isPending: boolean;
}

/**
 * Состояние архива над формой карточки и действие, которое его меняет.
 *
 * Над формой, а не среди её кнопок: архив не сохраняется «Сохранить»,
 * у него своя ручка и он срабатывает сразу. Кнопка рядом с «Сохранить»
 * читалась бы как часть правки — и архив, нажатый с несохранёнными
 * полями, казался бы сохранившим их.
 *
 * У архивной карточки строка объясняет, почему её нет на сайте, — иначе
 * модератор, открывший её по ссылке, решил бы, что сохранение не дошло.
 * Правка архивной работает как обычно: `PUT` архив не снимает
 * (docs/API.md, «Архив»).
 *
 * Про учётку строка действующей говорит заранее, ещё до окна: с T-120
 * архив её блокирует, и «связи сохранятся» без этой оговорки было бы
 * обещанием, которого бэкенд не держит.
 */
export function ArchiveBar({ archived, onArchive, onUnarchive, isPending }: ArchiveBarProps) {
  return (
    <div className="panel flex flex-wrap items-center justify-between gap-3 px-6 py-4">
      <p className="text-base text-text-default">
        {archived
          ? 'Карточка в архиве: в списках на сайте её нет, но по прямой ссылке она открывается.'
          : 'Если преподаватель ушёл с кафедры, отправьте карточку в архив. Данные сохранятся, привязанная учётная запись будет заблокирована.'}
      </p>

      <Button
        onClick={archived ? onUnarchive : onArchive}
        disabled={isPending}
      >
        {archived ? (
          <ArchiveRestore aria-hidden="true" className="size-4" />
        ) : (
          <Archive aria-hidden="true" className="size-4" />
        )}
        {archived ? 'Вернуть из архива' : 'В архив'}
      </Button>
    </div>
  );
}
