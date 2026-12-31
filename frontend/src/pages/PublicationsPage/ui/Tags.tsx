import { Pencil, Trash2 } from 'lucide-react';

import { errorId } from '@shared/lib';
import { primaryButton, secondaryButton } from '@shared/ui/buttonClass';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import { Input } from '@shared/ui/Controls';
import { FieldShell } from '@shared/ui/FormFields';
import { RowAction } from '@shared/ui/RowAction';
import { PageHeading } from '@shared/ui/PageHeading';

import { mutationMessage } from '../lib/mutationMessage';
import type { useTags } from '../model/useTags';
import { CatalogLink, MutationError, panelClass, PublicationsLayout, QueryStatus } from './common';

export function Tags({ state }: { state: ReturnType<typeof useTags> }) {
  const { tags, editing, name, nameError, setName, confirmDelete, save, remove, submit, edit, confirm } = state;
  const busy = save.isPending || remove.isPending;
  const id = 'publication-tag-name';
  return (
    <PublicationsLayout>
      <CatalogLink />
      <PageHeading>Управление тегами</PageHeading>
      <form key={editing?.id ?? 'new'} noValidate className={`${panelClass} flex flex-col gap-4`} onSubmit={submit}>
        <FieldShell id={id} label={editing ? 'Новое название тега' : 'Название нового тега'} error={nameError ?? undefined}>
          <Input id={id} name="name" aria-required aria-invalid={nameError !== null} aria-describedby={nameError ? errorId(id) : undefined}
            maxLength={100} value={name} disabled={busy} onChange={(event) => setName(event.target.value)} />
        </FieldShell>
        <MutationError error={save.error} />
        <div className="flex flex-wrap gap-2">
          <button className={primaryButton} disabled={busy}>{editing ? 'Сохранить' : 'Добавить тег'}</button>
          {editing && <button type="button" className={secondaryButton} onClick={() => edit(null)} disabled={busy}>Отмена</button>}
        </div>
      </form>
      <QueryStatus pending={tags.isPending} error={tags.error} retry={tags.refetch} />
      {tags.data?.length === 0 && <p>Тегов пока нет.</p>}
      <ul className="divide-y divide-default overflow-hidden rounded bg-white shadow-sm empty:hidden">
        {tags.data?.map((tag) => (
          <li key={tag.id} className="flex items-center justify-between gap-3 px-gutter-sm py-2 sm:px-gutter">
            <span className="min-w-0 break-words text-base text-text-heading">{tag.name}</span>
            <span className="flex shrink-0 gap-2">
              <RowAction label={`Переименовать тег «${tag.name}»`} icon={<Pencil aria-hidden className="size-4" />} onClick={() => edit(tag)} />
              <RowAction label={`Удалить тег «${tag.name}»`} tone="danger" icon={<Trash2 aria-hidden className="size-4" />} onClick={() => confirm(tag)} />
            </span>
          </li>
        ))}
      </ul>
      {confirmDelete && (
        <ConfirmDialog
          title="Удалить тег?"
          description={mutationMessage(remove.error) ?? `Тег «${confirmDelete.name}» пропадёт из справочника и всех публикаций.`}
          confirmLabel="Удалить"
          isPending={remove.isPending}
          onConfirm={() => remove.mutate(confirmDelete.id)}
          onCancel={() => confirm(null)}
        />
      )}
    </PublicationsLayout>
  );
}
