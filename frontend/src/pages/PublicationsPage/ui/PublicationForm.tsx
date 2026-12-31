import type { Publication } from '@entities/publication';
import { errorId } from '@shared/lib';
import { dangerButton } from '@shared/ui/buttonClass';
import ConfirmDialog from '@shared/ui/ConfirmDialog';
import { Input, Textarea } from '@shared/ui/Controls';
import { FilePicker } from '@shared/ui/FilePicker';
import { FormButtons } from '@shared/ui/FormButtons';
import { FieldShell } from '@shared/ui/FormFields';

import { mutationMessage } from '../lib/mutationMessage';
import type { PublicationField } from '../lib/readPublication';
import type { usePublicationEditor } from '../model/usePublication';
import { linkClass, panelClass, QueryStatus } from './common';

export type Draft = Partial<Pick<Publication, 'name' | 'url' | 'year'>>;

const optionalFields = [
  { name: 'pages', label: 'Страницы', max: 50 },
  { name: 'volN', label: 'Том и номер', max: 100 },
  { name: 'isbn', label: 'ISBN', max: 20 },
] as const;

const checkbox = 'size-4 rounded border-gray-300 text-primary focus:ring-primary';

export function PublicationForm({ item, draft, state, onCancel }: {
  item?: Publication;
  draft: Draft;
  state: ReturnType<typeof usePublicationEditor>;
  onCancel: () => void;
}) {
  const { tags, save, remove, submit, change, errors, confirmDelete, setConfirmDelete } = state;
  const busy = save.isPending || remove.isPending;

  function field(name: PublicationField, isRequired = false) {
    const id = `publication-${name}`;
    const error = errors[name];
    return {
      shell: { id, error, isRequired },
      input: {
        id, name, 'aria-required': isRequired || undefined,
        'aria-invalid': error !== undefined, 'aria-describedby': error && errorId(id),
      },
    };
  }

  const name = field('name', true);
  const authors = field('authors', true);
  const description = field('description', true);
  const source = field('source', true);
  const year = field('year', true);
  const url = field('url');
  const pdf = field('pdf');

  return (
    <>
      <form noValidate className={`${panelClass} flex flex-col gap-5`} onChange={change} onSubmit={submit}>
        <fieldset disabled={busy} className="flex min-w-0 flex-col gap-5">
          <FieldShell {...name.shell} label="Название">
            <Input {...name.input} maxLength={200} defaultValue={item?.name ?? draft.name} />
          </FieldShell>
          <FieldShell {...authors.shell} label="Авторы (по одному на строку)">
            <Textarea {...authors.input} rows={3} defaultValue={item?.authors.join('\n')} />
          </FieldShell>
          <FieldShell {...description.shell} label="Описание">
            <Textarea {...description.input} rows={5} defaultValue={item?.description} />
          </FieldShell>
          <FieldShell {...source.shell} label="Источник">
            <Input {...source.input} maxLength={200} defaultValue={item?.source} />
          </FieldShell>
          <FieldShell {...url.shell} label="Ссылка на публикацию">
            <Input {...url.input} inputMode="url" maxLength={200} placeholder="https://"
              defaultValue={item?.url ?? draft.url ?? undefined} />
          </FieldShell>
          <div className="grid gap-5 sm:grid-cols-2">
            <FieldShell {...year.shell} label="Год">
              <Input {...year.input} inputMode="numeric" maxLength={4} defaultValue={item?.year ?? draft.year ?? undefined} />
            </FieldShell>
            {optionalFields.map(({ name: key, label, max }) => (
              <FieldShell key={key} id={`publication-${key}`} label={label}>
                <Input id={`publication-${key}`} name={key} maxLength={max} defaultValue={item?.[key] ?? undefined} />
              </FieldShell>
            ))}
          </div>
          <FieldShell {...pdf.shell} label={'PDF (до 15\u00a0МБ)'}>
            <FilePicker id={pdf.input.id} name="pdf" accept=".pdf,application/pdf" disabled={busy}
              aria-invalid={pdf.input['aria-invalid']} aria-describedby={pdf.input['aria-describedby']} />
          </FieldShell>
          {item?.file && (
            <div className="flex flex-col items-start gap-2 text-base">
              {item.fileUrl && <a className={linkClass} href={item.fileUrl}>Текущий PDF</a>}
              <label className="flex items-center gap-2"><input type="checkbox" className={checkbox} name="removeFile" /> Убрать текущий PDF</label>
            </div>
          )}
          <fieldset className="flex min-w-0 flex-col gap-2 text-base">
            <legend className="mb-1.5 font-bold text-text-heading">Теги</legend>
            <QueryStatus pending={tags.isPending} error={tags.error} retry={tags.refetch} />
            {tags.data?.length === 0 && <p>Тегов пока нет.</p>}
            {tags.data?.map((tag) => (
              <label key={tag.id} className="flex items-center gap-2">
                <input type="checkbox" className={checkbox} name="tagIds" value={tag.id}
                  defaultChecked={item?.tags.some(({ id }) => id === tag.id)} />
                {tag.name}
              </label>
            ))}
          </fieldset>
        </fieldset>
        <FormButtons error={mutationMessage(save.error)} isPending={busy} onCancel={onCancel} />
      </form>
      {item && (
        <button type="button" className={`${dangerButton} w-fit`} disabled={busy}
          onClick={() => setConfirmDelete(true)}>Удалить публикацию</button>
      )}
      {item && confirmDelete && (
        <ConfirmDialog
          title="Удалить публикацию?"
          description={mutationMessage(remove.error) ?? `Публикация «${item.name}» будет удалена. Восстановить её нельзя.`}
          confirmLabel="Удалить"
          isPending={remove.isPending}
          onConfirm={() => remove.mutate(item.id)}
          onCancel={() => { remove.reset(); setConfirmDelete(false); }}
        />
      )}
    </>
  );
}
