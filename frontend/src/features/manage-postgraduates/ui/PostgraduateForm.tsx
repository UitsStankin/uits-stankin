import type { FormEventHandler } from 'react';
import { portalYear } from '@shared/lib/portalDate';
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';

import { TeacherSelect } from '@entities/teacher';
import type { TeacherListItem } from '@shared/types';
import { FormButtons } from '@shared/ui/FormButtons';
import { TextAreaField, TextField } from '@shared/ui/FormFields';

import type { PostgraduateFormValues } from '../model/postgraduateSchema';

interface PostgraduateFormProps {
  register: UseFormRegister<PostgraduateFormValues>;
  /** Для выбора руководителя: он живёт через `Controller`. */
  control: Control<PostgraduateFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
  /** Ошибки полей: и от zod, и разложенные из ответа сервера. */
  fieldErrors: FieldErrors<PostgraduateFormValues>;
  /** Ошибка, не привязанная к полю. `null` — баннера нет. */
  formError: string | null;
  isPending: boolean;
  teachers: readonly TeacherListItem[];
  isLoadingTeachers: boolean;
  hasTeachersFailed: boolean;
  /** Подпись кнопки отправки: у новой записи это не «Сохранить». */
  submitLabel: string;
}

/**
 * Форма записи аспирантуры. Чистая: ничего не помнит, не запрашивает
 * и не решает, что считать ошибкой, — всё приходит пропсами
 * из `model/usePostgraduateForm.ts`.
 *
 * Полей два сорта, и порядок формы это показывает: сперва аспирант —
 * ФИО, группа, год поступления, — потом его научная работа:
 * специальность, тема, руководитель. Так же они разложены в таблице
 * на сайте, только группы там нет.
 *
 * Год — текстовое поле с цифровой клавиатурой, а не `type="number"`:
 * у числового поля колесо мыши меняет значение под курсором, а `2024`
 * в нём — не величина, которую крутят, а метка набора.
 */
export function PostgraduateForm({
  register,
  control,
  onSubmit,
  onCancel,
  fieldErrors,
  formError,
  isPending,
  teachers,
  isLoadingTeachers,
  hasTeachersFailed,
  submitLabel,
}: PostgraduateFormProps) {
  const student = fieldErrors.student;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="postgraduate-last-name"
          isRequired
          label="Фамилия"
          error={student?.lastName?.message}
          registration={register('student.lastName')}
        />

        <TextField
          id="postgraduate-first-name"
          isRequired
          label="Имя"
          error={student?.firstName?.message}
          registration={register('student.firstName')}
        />

        <TextField
          id="postgraduate-patronymic"
          label="Отчество"
          error={student?.patronymic?.message}
          registration={register('student.patronymic')}
        />

        <TextField
          id="postgraduate-group"
          isRequired
          label="Группа"
          error={student?.group?.message}
          registration={register('student.group')}
        />

        <TextField
          id="postgraduate-admission-year"
          isRequired
          label="Год поступления"
          inputMode="numeric"
          placeholder={String(portalYear())}
          error={student?.admissionYear?.message}
          registration={register('student.admissionYear')}
        />

        <TextField
          id="postgraduate-speciality"
          label="Научная специальность"
          placeholder="2.3.1"
          error={student?.speciality?.message}
          registration={register('student.speciality')}
        />
      </div>

      <TextAreaField
        id="postgraduate-diploma-theme"
        label="Тема диссертации"
        rows={3}
        error={student?.diplomaTheme?.message}
        registration={register('student.diplomaTheme')}
      />

      <Controller
        name="teacherId"
        control={control}
        render={({ field }) => (
          <TeacherSelect
            id="postgraduate-teacher"
            label="Научный руководитель"
            noneLabel="Не назначен"
            hint="Без руководителя запись остаётся в таблице на сайте с пометкой «не назначен»."
            teachers={teachers}
            value={field.value}
            onChange={field.onChange}
            // Подписи руководителя в записи формы нет — контракт отдаёт
            // только `teacherId`. Пункт для карточки вне списка подпишется
            // номером: так бывает с архивной карточкой (F-53).
            currentName={null}
            isLoading={isLoadingTeachers}
            hasFailed={hasTeachersFailed}
            error={
              fieldErrors.teacherId?.message ??
              (hasTeachersFailed ? 'Не удалось загрузить список преподавателей' : undefined)
            }
          />
        )}
      />

      <FormButtons submitLabel={submitLabel} error={formError} isPending={isPending} onCancel={onCancel} />
    </form>
  );
}
