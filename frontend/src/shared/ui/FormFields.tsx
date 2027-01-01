import { Input, Select, Textarea } from '@shared/ui/Controls';
import type { ComponentProps } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { cn, errorId, hintId, labelId } from '@shared/lib';

/** Звёздочка обязательного поля. Диктору о нём говорит `aria-required`. */
export const REQUIRED_MARK = "after:ml-0.5 after:text-danger after:content-['*'_/_'']";

export const fieldLabel = 'text-sm font-medium text-text-heading';

/**
 * Поля формы: текст, селект, многострочное, флажок. Чистые: значение ведёт
 * react-hook-form через `registration`, ошибка приходит пропсом.
 *
 * Один файл на четыре компонента — у них одна причина для изменения:
 * вид поля формы.
 *
 * Заведены в фиче правки карточки ППС (F-16) и перенесены сюда вторым
 * потребителем — формой профиля (F-27): та берёт `TextField` целиком,
 * и копия отличалась бы от оригинала ровно до первой правки одной из них.
 * Переезд планировался к формам админки (F-40), но ждать четвёртой копии
 * незачем — F-40 возьмёт готовое.
 *
 * Вход и смена пароля сюда пока не переведены: у них своя разметка
 * с кнопкой «показать пароль» (`features/change-password/ui/PasswordField`),
 * и сводить её с этой — отдельная работа, а не побочный эффект переезда.
 */

interface FieldBaseProps {
  id: string;
  label: string;
  /** Текст ошибки под полем; `undefined` — ошибки нет. */
  error?: string;
  /** Результат `register(...)` из react-hook-form. */
  registration: UseFormRegisterReturn;
  /** Поле обязательно: звёздочка у подписи и `aria-required`. */
  isRequired?: boolean;
}

/**
 * Подпись сверху, сообщение об ошибке снизу — общий каркас всех полей.
 *
 * Экспортируется ради rich-text редактора (F-41): у него своё содержимое,
 * но подпись, отступы и разметка ошибки обязаны совпадать с соседними
 * полями формы — а совпадают они только тогда, когда рисуются одним кодом.
 */
export function FieldShell({
  id,
  label,
  error,
  isRequired = false,
  labelAsText = false,
  children,
}: Pick<FieldBaseProps, 'id' | 'label' | 'error' | 'isRequired'> & {
  /**
   * Подпись обычным текстом с идентификатором вместо `<label for>`.
   *
   * `<label for>` цепляется только к полям ввода; редактор — это
   * `contenteditable`, и подпись к нему привязывают через
   * `aria-labelledby`, которому нужен `id` самой подписи.
   */
  labelAsText?: boolean;
  children: React.ReactNode;
}) {
  const labelClass = cn(fieldLabel, isRequired && REQUIRED_MARK);

  return (
    <div className="flex flex-col gap-1.5">
      {labelAsText ? (
        <span id={labelId(id)} className={labelClass}>
          {label}
        </span>
      ) : (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      )}
      {children}
      {error && (
        <p id={errorId(id)} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Атрибуты доступности, одинаковые у всех трёх полей. */
function ariaProps(
  id: string,
  error: string | undefined,
  isRequired: boolean | undefined,
  hint?: string,
) {
  return {
    'aria-required': isRequired,
    'aria-invalid': error !== undefined,
    'aria-describedby': [hint && hintId(id), error && errorId(id)].filter(Boolean).join(' ') || undefined,
  };
}

export function TextField({
  id,
  label,
  error,
  registration,
  isRequired,
  hint,
  type = 'text',
  ...inputProps
}: FieldBaseProps & {
  hint?: string;
  type?: 'text' | 'email' | 'tel' | 'password';
} & Pick<ComponentProps<'input'>, 'autoComplete' | 'inputMode' | 'placeholder' | 'disabled'>) {
  return (
    <FieldShell id={id} label={label} error={error} isRequired={isRequired}>
      <Input id={id} type={type} {...ariaProps(id, error, isRequired, hint)} {...inputProps} {...registration} />
      {hint && <p id={hintId(id)} className="text-sm text-text-muted">{hint}</p>}
    </FieldShell>
  );
}

export function SelectField({
  id,
  label,
  error,
  registration,
  isRequired,
  emptyLabel,
  options,
}: FieldBaseProps & {
  /**
   * Подпись пустого значения — «Без степени», «Без звания». Не задана —
   * пустого значения у поля нет вовсе: тип записи новости обязателен
   * по контракту, и пункт «не выбрано» предлагал бы отправить форму
   * в состояние, которое сервер отклонит (F-43).
   */
  emptyLabel?: string;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <FieldShell id={id} label={label} error={error} isRequired={isRequired}>
      {/* Родной select: опций меньше десятка, поиск не нужен, а клавиатура,
          мобильные списки и диктор достаются бесплатно. */}
      <Select id={id} {...ariaProps(id, error, isRequired)} {...registration}>
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </FieldShell>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  registration,
  isRequired,
  rows = 4,
}: FieldBaseProps & { rows?: number }) {
  return (
    <FieldShell id={id} label={label} error={error} isRequired={isRequired}>
      <Textarea id={id} rows={rows} {...ariaProps(id, error, isRequired)} {...registration} />
    </FieldShell>
  );
}

/**
 * Флажок: подпись справа от квадратика, а не сверху, — поэтому мимо
 * `FieldShell`. Каркас общих полей ставит подпись над содержимым, и флажок
 * в нём висел бы под своим текстом, оторванный от него.
 *
 * `hint` — строка под флажком, объясняющая последствие. У «Опубликовать»
 * она не украшение: снятый флажок означает черновик, которого на сайте
 * не видно, и это ровно то, чего от формы не ждут (docs/API.md, «Новости:
 * создание, правка, удаление»).
 */
export function CheckboxField({
  id,
  label,
  hint,
  error,
  registration,
  disabled,
}: FieldBaseProps & {
  hint?: string;
  /**
   * Запертый флажок — показать значение, которое менять нельзя: админу
   * нельзя снять с себя права и заблокировать себя (F-46). Значение
   * отправляет вызывающий: у запертого поля react-hook-form его не ждут.
   */
  disabled?: boolean;
}) {
  // Диктору объяснение и ошибка достаются только через `aria-describedby`:
  // текст, стоящий рядом в разметке, он к полю сам не привяжет.
  const describedBy = [hint && hintId(id), error && errorId(id)].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-8 items-center gap-2.5">
        <input
          id={id}
          type="checkbox"
          className="disabled:opacity-60"
          disabled={disabled}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          {...registration}
        />
        <label htmlFor={id} className="cursor-pointer text-base text-text-heading">
          {label}
        </label>
      </div>

      {hint && (
        <p id={hintId(id)} className="-mt-1 pl-7.5 text-sm text-text-muted">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId(id)} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
