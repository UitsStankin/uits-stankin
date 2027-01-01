import { accountName } from '@shared/lib';
import { FieldShell } from '@shared/ui/FormFields';
import { Picker, type PickerOption } from '@shared/ui/Picker';
import type { UserDirectoryEntry } from '@shared/types';

interface AccountFieldProps {
  /** Учётки с ролью преподавателя из `GET /api/users/directory`. */
  accounts: readonly UserDirectoryEntry[];
  /** Выбранная учётка; `null` — карточка ни к кому не привязана. */
  value: number | null;
  onChange: (userId: number | null) => void;
  /** Справочник ещё едет: список пуст не потому, что учёток нет. */
  isLoading: boolean;
  /**
   * Что сказать под полем: сбой справочника либо отказ сервера по связи.
   * `null` — сообщения нет.
   */
  error: string | null;
  /**
   * Не удалось загрузить учётные записи — отдельным признаком, а не по наличию `error`:
   * от него зависит, заперт ли выбор, а место под сообщением может занять
   * отказ сохранения («Учётная запись уже связана с карточкой id=3»),
   * и тогда по тексту сбой справочника уже не отличить.
   */
  hasFailed: boolean;
}

/**
 * Связь карточки с учётной записью — выпадающий список учёток
 * преподавателей.
 *
 * Чистый: справочник, выбранное значение и состояние загрузки приходят
 * пропсами.
 *
 * **Мимо react-hook-form**, как и дисциплины рядом: обе сущности сверх
 * карточки живут в состоянии хука. Причина не в удобстве — отказ по этому
 * полю приходит без словаря `errors` (`InvalidRequestException` отвечает
 * одним `detail`), и подсветить поле всё равно нечем: сообщение уходит
 * в общий баннер. Регистрация в форме дала бы только видимость.
 *
 * Пустой пункт есть и назван словами: карточка без учётки — это штатно,
 * а не «не выбрано». Учётная запись есть не у каждого преподавателя,
 * и снять связь модератор должен уметь тем же списком, что и поставить.
 *
 * ФИО в справочнике может быть не заполнено вовсе — тогда подпись
 * собирается из `id`: пустой пункт списка выбрать можно, но понять,
 * что выбрал, нельзя.
 *
 * **Привязанной учётки может не быть в справочнике.** Он отдаёт только
 * действующие учётки с ролью преподавателя, а связь у карточки остаётся
 * и после блокировки, и после снятия роли. С T-120 это обычное дело:
 * архив блокирует учётку, и у каждой архивной карточки с учёткой её
 * в справочнике нет. Без своего пункта `<select>` не находит значения
 * и показывает «Без учётной записи» — подпись врёт, хотя связь в форме
 * цела и уйдёт обратно в `PUT` (бэкенд блокировку при связи не проверяет).
 * Пункт подписан номером: ФИО взять неоткуда, справочник его не отдал.
 */
export function AccountField({
  accounts,
  value,
  onChange,
  isLoading,
  error,
  hasFailed,
}: AccountFieldProps) {
  const id = 'teacher-account';
  // Пока справочник едет или не доехал, «нет в справочнике» сказать
  // нельзя: его ещё нет.
  const isOutsideDirectory =
    value !== null && !isLoading && !hasFailed && !accounts.some((account) => account.id === value);

  const options: PickerOption<number | null>[] = [
    { value: null, label: emptyLabel(isLoading, hasFailed) },
    ...(isOutsideDirectory
      ? [{ value, label: `Учётная запись № ${String(value)} — нет в справочнике` }]
      : []),
    ...accounts.map((account) => ({ value: account.id, label: accountName(account) })),
  ];

  return (
    <FieldShell id={id} label="Учётная запись" error={error ?? undefined}>
      <Picker
        id={id}
        listLabel="Учётная запись"
        options={options}
        selected={[value]}
        onPick={onChange}
        text={options.find((option) => option.value === value)?.label ?? options[0].label}
        disabled={isLoading || hasFailed}
      />

      {isOutsideDirectory && (
        <p className="text-sm text-text-muted">
          Учётная запись заблокирована или у неё снята роль преподавателя. Связь сохранится, если
          не выбрать другую.
        </p>
      )}

      <p className="text-sm text-text-muted">
        Привязанная учётная запись даёт преподавателю доступ к карточке из личного кабинета.
        К каждой учётной записи можно привязать одну карточку.
      </p>
    </FieldShell>
  );
}

function emptyLabel(isLoading: boolean, hasFailed: boolean): string {
  if (isLoading) return 'Загружаем справочник…';
  if (hasFailed) return 'Не удалось загрузить учётные записи';

  return 'Без учётной записи';
}
