import { fieldLabel } from '@shared/ui/FormFields';
import { Picker } from '@shared/ui/Picker';
interface GroupSelectProps {
  value: string;
  groups: readonly string[];
  onChange: (group: string) => void;
}

/**
 * Выбор группы. Чистый: список и значение приходят пропсами.
 *
 * Родной `select`, а не ссылки-фильтры, как в админке: групп — десятки,
 * и ряд из них занял бы полэкрана. Мобильный список, клавиатура и диктор
 * у родного достаются бесплатно; поиск по первым буквам в нём тоже есть.
 */
export function GroupSelect({ value, groups, onChange }: GroupSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="exam-group" className={fieldLabel}>
        Группа
      </label>
      <Picker
        id="exam-group"
        listLabel="Группа"
        options={['', ...groups].map((group) => ({ value: group, label: group || 'Все группы' }))}
        selected={[value]}
        onPick={onChange}
        text={value || 'Все группы'}
        className="sm:w-64"
      />
    </div>
  );
}
