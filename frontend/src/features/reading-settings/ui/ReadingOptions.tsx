import { cn } from '@shared/lib';
import { Button } from '@shared/ui/Button';
import { Checkbox } from '@shared/ui/Checkbox';

import { sizes, type Settings } from '../model/useReadingSettings';

interface Props {
  settings: Settings;
  onChange: (next: Settings) => void;
  onReset: () => void;
  onClose: () => void;
}

const choice =
  'min-h-11 rounded border border-field bg-white p-2 text-base text-text-heading transition-colors duration-120 hover:border-text-heading aria-pressed:border-primary aria-pressed:bg-selected aria-pressed:text-primary';

export function ReadingOptions({ settings, onChange, onReset, onClose }: Props) {
  return (
    <div className="flex flex-col gap-3 text-base">
      <fieldset>
        <legend className="mb-2 font-medium text-text-heading">Размер шрифта</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              className={cn(choice, 'flex-1 px-0 whitespace-nowrap')}
              aria-pressed={settings.size === size}
              onClick={() => onChange({ ...settings, size })}
            >
              {size}%
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-medium text-text-heading">Контраст</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(['light', 'dark'] as const).map((contrast) => (
            <button
              key={contrast}
              type="button"
              className={choice}
              aria-pressed={settings.contrast === contrast}
              onClick={() => onChange({ ...settings, contrast })}
            >
              {contrast === 'light' ? 'Чёрный на белом' : 'Белый на чёрном'}
            </button>
          ))}
        </div>
      </fieldset>
      <Checkbox
          checked={settings.hideImages}
          onChange={(event) => onChange({ ...settings, hideImages: event.target.checked })}
      >
        Скрыть изображения
      </Checkbox>
      <Button variant="primary" className="min-h-11" onClick={onClose}>Готово</Button>
      <Button variant="ghost" className="min-h-11" onClick={onReset}>Обычная версия</Button>
    </div>
  );
}
