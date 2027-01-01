export const EVENT_COLORS = [
  { value: '#11a1fd', name: 'Голубой' },
  { value: '#2f5bff', name: 'Синий' },
  { value: '#8b3dff', name: 'Фиолетовый' },
  { value: '#f0359b', name: 'Розовый' },
  { value: '#f5333f', name: 'Красный' },
  { value: '#ff7a00', name: 'Оранжевый' },
  { value: '#ffc400', name: 'Жёлтый' },
  { value: '#12b76a', name: 'Зелёный' },
] as const;

/** Цвет нового события — `primary` портала, он же умолчание оригинала. */
export const DEFAULT_EVENT_COLOR = EVENT_COLORS[0].value;

export function isPoolColor(color: string): boolean {
  return EVENT_COLORS.some(({ value }) => value === color.toLowerCase());
}
