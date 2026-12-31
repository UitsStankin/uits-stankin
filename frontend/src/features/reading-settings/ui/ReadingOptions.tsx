import { sizes, type Settings } from '../model/useReadingSettings';

interface Props {
  settings: Settings;
  onChange: (next: Settings) => void;
  onReset: () => void;
  onClose: () => void;
}

const choice = 'min-h-[44px] rounded border p-2 text-base';

export function ReadingOptions({ settings, onChange, onReset, onClose }: Props) {
  return (
    <div className="flex flex-col gap-3 text-base">
      <fieldset>
        <legend className="mb-2 font-bold">Размер шрифта</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              className="min-h-[44px] flex-1 whitespace-nowrap rounded border py-2 text-base"
              aria-pressed={settings.size === size}
              onClick={() => onChange({ ...settings, size })}
            >
              {size}%
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Контраст</legend>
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
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          className="size-5"
          checked={settings.hideImages}
          onChange={(event) => onChange({ ...settings, hideImages: event.target.checked })}
        />
        Скрыть изображения
      </label>
      <button className={choice + ' font-bold'} type="button" onClick={onClose}>Готово</button>
      <button className="underline" type="button" onClick={onReset}>Обычная версия</button>
    </div>
  );
}
