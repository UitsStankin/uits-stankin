import type { SummaryTeacher } from '@entities/schedule';
import { Checkbox } from '@shared/ui/Checkbox';
import { fieldLabel } from '@shared/ui/FormFields';
import { MultiPicker } from '@shared/ui/Picker/MultiPicker';

interface TeacherFilterProps {
  teachers: readonly SummaryTeacher[];
  selected: readonly SummaryTeacher[];
  onChange: (ids: readonly number[]) => void;
  onlyWithCabinet: boolean;
  onOnlyWithCabinetChange: (value: boolean) => void;
}

export function TeacherFilter({
  teachers,
  selected,
  onChange,
  onlyWithCabinet,
  onOnlyWithCabinetChange,
}: TeacherFilterProps) {
  return (
    <div className="flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-end">
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="summary-teacher" className={fieldLabel}>
          Преподаватели
        </label>
        <MultiPicker
          id="summary-teacher"
          label="Преподаватели"
          placeholder="Все преподаватели"
          options={teachers.map(({ id, name }) => ({ value: id, label: name }))}
          selected={selected.map(({ id }) => id)}
          onChange={onChange}
          shortLabel={(name) => name.split(' ')[0]}
          className="sm:w-84"
        />
      </div>
      <Checkbox
        checked={onlyWithCabinet}
        onChange={(event) => onOnlyWithCabinetChange(event.target.checked)}
        className="sm:min-h-10"
      >
        Только с аудиторией
      </Checkbox>
    </div>
  );
}
