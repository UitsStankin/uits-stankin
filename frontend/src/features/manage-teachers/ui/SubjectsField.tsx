import { cn } from '@shared/lib';
import { Checkbox } from '@shared/ui/Checkbox';
import { FieldShell } from '@shared/ui/FormFields';
import type { Subject } from '@shared/types';

interface SubjectsFieldProps {
  /** Словарь целиком — `GET /api/subjects`. */
  subjects: readonly Subject[];
  /** Отмеченные дисциплины. */
  value: readonly number[];
  onToggle: (id: number) => void;
  /** Словарь ещё едет: пусто не значит «дисциплин нет». */
  isLoading: boolean;
  /** Словарь не доехал вовсе. `null` — доехал. */
  error: string | null;
}

/**
 * Дисциплины преподавателя — флажки по словарю.
 *
 * Чистый: словарь, отмеченное и состояние загрузки приходят пропсами.
 *
 * **Флажки, а не множественный `<select>`**: родной `multiple` требует
 * держать Ctrl, чтобы не потерять уже выбранное, и на этом теряют выбор
 * все, кто про Ctrl не знает. Дисциплин у кафедры десятки, не сотни —
 * список помещается в прокручиваемую рамку целиком, и видно сразу, что
 * отмечено, а что нет.
 *
 * **Мимо react-hook-form**, как и учётная запись рядом: набор отмеченных
 * — не поле ввода, а `fieldset`, и отказ по нему приходит без словаря
 * `errors`. То же решение, что у ключа фото, который тоже живёт
 * в состоянии хука, а не в форме.
 *
 * `fieldset` с `legend` — не украшение: без них диктор читает двадцать
 * флажков подряд, не сказав, к чему они относятся. Подпись группы рисует
 * общий каркас поля, поэтому `legend` спрятан от глаз, но не от диктора.
 */
export function SubjectsField({
  subjects,
  value,
  onToggle,
  isLoading,
  error,
}: SubjectsFieldProps) {
  const id = 'teacher-subjects';

  return (
    <FieldShell id={id} label="Дисциплины" error={error ?? undefined} labelAsText>
      {isLoading && <p className="text-base text-text-muted">Загружаем словарь дисциплин…</p>}

      {/* Словарь пуст — это не сбой формы, а состояние кафедры: дисциплины
          заводятся своим разделом админки, и отправлять туда полезнее,
          чем показывать пустую рамку. */}
      {!isLoading && error === null && subjects.length === 0 && (
        <p className="text-base text-text-muted">
          Словарь дисциплин пуст. Заполните его в разделе «Дисциплины» — здесь появятся флажки.
        </p>
      )}

      {subjects.length > 0 && (
        <fieldset
          className={cn(
            'max-h-64 overflow-y-auto rounded border border-field px-3.5 py-2',
            'flex flex-col gap-1',
          )}
        >
          <legend className="sr-only">Дисциплины преподавателя</legend>

          {subjects.map((subject) => (
            <Checkbox
              key={subject.id}
              className="w-full shrink-0"
                checked={value.includes(subject.id)}
                onChange={() => onToggle(subject.id)}
            >
              {subject.name}
            </Checkbox>
          ))}
        </fieldset>
      )}
    </FieldShell>
  );
}
