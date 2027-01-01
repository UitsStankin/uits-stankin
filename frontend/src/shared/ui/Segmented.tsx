import { segmentItem, segmentTrack } from './segmentClass';

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  current: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ label, options, current, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={segmentTrack}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === current}
          data-text={option.label}
          onClick={() => onChange(option.value)}
          className={segmentItem(option.value === current)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
