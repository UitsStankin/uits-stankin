import type { FormEventHandler } from 'react';
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';

import { FormButtons } from '@shared/ui/FormButtons';
import { TextField } from '@shared/ui/FormFields';
import { MarkdownEditor } from '@shared/ui/MarkdownEditor';

import type { EditablePageFormValues } from '../model/editablePageSchema';

interface EditablePageFormProps {
  register: UseFormRegister<EditablePageFormValues>;
  /** Для исходника: поле Markdown управляемое и живёт через `Controller`. */
  control: Control<EditablePageFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
  /** Ошибки полей: и от zod, и разложенные из ответа сервера. */
  fieldErrors: FieldErrors<EditablePageFormValues>;
  /** Ошибка, не привязанная к полю. `null` — баннера нет. */
  formError: string | null;
  isPending: boolean;
}

/**
 * Форма раздела. Чистая: всё приходит пропсами из
 * `model/useEditablePageForm.ts`.
 *
 * Два поля, и второе — не rich-text редактор, а правка исходника
 * Markdown с предпросмотром (`shared/ui/MarkdownEditor`): в базе лежит
 * исходник, и WYSIWYG переписал бы разметку модератора в свою.
 *
 * Картинки уходят в раздел хранилища `pages` — его завёл T-79 ровно под
 * эту форму, и адрес из ответа встаёт в текст как `![](/media/...)`.
 */
export function EditablePageForm({
  register,
  control,
  onSubmit,
  onCancel,
  fieldErrors,
  formError,
  isPending,
}: EditablePageFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        id="editable-page-title"
        isRequired
        label="Подпись раздела"
        hint="Видна только в админке."
        error={fieldErrors.title?.message}
        registration={register('title')}
      />

      <Controller
        name="text"
        control={control}
        render={({ field }) => (
          <MarkdownEditor
            id="editable-page-text"
            label="Текст раздела"
            value={field.value}
            onChange={field.onChange}
            error={fieldErrors.text?.message}
            disabled={isPending}
            imageCategory="pages"
          />
        )}
      />

      <FormButtons error={formError} isPending={isPending} onCancel={onCancel} />
    </form>
  );
}
