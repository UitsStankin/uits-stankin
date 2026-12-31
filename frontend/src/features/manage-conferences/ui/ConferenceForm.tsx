import type { FormEventHandler } from 'react';
import { FormButtons } from '@shared/ui/FormButtons';
import { DateInput, TimeInput } from '@shared/ui/DateInput';
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';

import { CheckboxField, FieldShell, TextAreaField, TextField } from '@shared/ui/FormFields';
import { ImagePicker } from '@shared/ui/ImagePicker';
import { RichTextEditor } from '@shared/ui/RichTextEditor';

import type { ConferenceFormValues } from '../model/conferenceSchema';

interface ConferenceFormProps {
  register: UseFormRegister<ConferenceFormValues>;
  /** Для rich-text поля: оно не элемент ввода и живёт через `Controller`. */
  control: Control<ConferenceFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
  /** Ошибки полей: и от zod, и разложенные из ответа сервера. */
  fieldErrors: FieldErrors<ConferenceFormValues>;
  /** Ошибка, не привязанная к полю. `null` — баннера нет. */
  formError: string | null;
  isPending: boolean;
  coverUrl: string | null;
  hasCover: boolean;
  coverError: string | null;
  isUploadingCover: boolean;
  onCoverSelect: (file: File) => void;
  onCoverRemove: () => void;
}

/**
 * Форма объявления о конференции. Чистая: ничего не помнит, не запрашивает
 * и не решает, что считать ошибкой, — всё приходит пропсами из
 * `model/useConferenceForm.ts`.
 *
 * Порядок полей — как в карточке на сайте и как в старой админке Django:
 * что за конференция, когда, кто проводит и как связаться, потом картинка
 * и текст. Даты и контакты стоят в ряд: поля у них короткие, а панель
 * формы в 576 px вмещает три выбора даты без переноса.
 *
 * «Название», а не «Заголовок»: у новости поле ввода и кнопка панели
 * редактора зовутся одинаково, и различать их пришлось ролью (F-43).
 * Здесь это ещё и честнее — у конференции название, а не заголовок статьи.
 */
export function ConferenceForm({
  register,
  control,
  onSubmit,
  onCancel,
  fieldErrors,
  formError,
  isPending,
  coverUrl,
  hasCover,
  coverError,
  isUploadingCover,
  onCoverSelect,
  onCoverRemove,
}: ConferenceFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        id="conference-title"
        isRequired
        label="Название"
        error={fieldErrors.title?.message}
        registration={register('title')}
      />

      <TextAreaField
        id="conference-description"
        label="Краткое описание"
        rows={3}
        error={fieldErrors.description?.message}
        registration={register('description')}
      />

      {/* Однодневной конференции дата окончания не нужна: равная дате
          начала она всё равно сохранится как пустая (docs/API.md). */}
      <div className="grid gap-5 sm:grid-cols-3">
        <Controller control={control} name="startDate" render={({ field }) => (
          <FieldShell id="conference-start-date" label="Дата начала" error={fieldErrors.startDate?.message}>
            <DateInput id="conference-start-date" {...field} onValueChange={field.onChange}
              aria-invalid={Boolean(fieldErrors.startDate)} aria-describedby={fieldErrors.startDate ? 'conference-start-date-error' : undefined} />
          </FieldShell>
        )} />

        <Controller control={control} name="endDate" render={({ field }) => (
          <FieldShell id="conference-end-date" label="Дата окончания" error={fieldErrors.endDate?.message}>
            <DateInput id="conference-end-date" {...field} onValueChange={field.onChange}
              aria-invalid={Boolean(fieldErrors.endDate)} aria-describedby={fieldErrors.endDate ? 'conference-end-date-error' : undefined} />
          </FieldShell>
        )} />

        <Controller control={control} name="time" render={({ field }) => (
          <FieldShell id="conference-time" label="Время начала" error={fieldErrors.time?.message}>
            <TimeInput id="conference-time" {...field} onValueChange={field.onChange}
              aria-invalid={Boolean(fieldErrors.time)} aria-describedby={fieldErrors.time ? 'conference-time-error' : undefined} />
          </FieldShell>
        )} />
      </div>

      <TextField
        id="conference-organizer"
        label="Организатор"
        error={fieldErrors.organizer?.message}
        registration={register('organizer')}
      />

      {/* `autoComplete="off"`: это контакты конференции, а не того, кто
          заполняет форму, — браузер подставил бы сюда почту модератора. */}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="conference-contact-email"
          type="email"
          label="Почта для связи"
          autoComplete="off"
          error={fieldErrors.contactEmail?.message}
          registration={register('contactEmail')}
        />

        <TextField
          id="conference-contact-phone"
          type="tel"
          label="Телефон для связи"
          autoComplete="off"
          error={fieldErrors.contactPhone?.message}
          registration={register('contactPhone')}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-base font-bold text-text-heading">Обложка</span>

        <ImagePicker
          variant="cover"
          previewUrl={coverUrl}
          isUploading={isUploadingCover}
          error={coverError}
          onSelect={onCoverSelect}
          onRemove={onCoverRemove}
        />
      </div>

      {/* Описание обложки спрашивается только вместе с обложкой: без
          картинки оно ничего не описывает. */}
      {hasCover && (
        <TextField
          id="conference-preview-image-description"
          label="Описание обложки"
          placeholder="Что на картинке"
          error={fieldErrors.previewImageDescription?.message}
          registration={register('previewImageDescription')}
        />
      )}

      {/* Картинки внутри текста — в раздел `news`, как и обложка: у раздела
          хранилища нет своего имени под конференции (docs/API.md). */}
      <Controller
        name="content"
        control={control}
        render={({ field }) => (
          <RichTextEditor
            id="conference-content"
            label="Содержание"
            value={field.value}
            onChange={field.onChange}
            error={fieldErrors.content?.message}
            disabled={isPending}
            imageCategory="news"
          />
        )}
      />

      <CheckboxField
        id="conference-display"
        label="Опубликовать"
        hint="Снятый флажок оставляет объявление черновиком: на сайте его не видно."
        error={fieldErrors.display?.message}
        registration={register('display')}
      />

      <FormButtons error={formError} isPending={isPending} onCancel={onCancel} />
    </form>
  );
}
