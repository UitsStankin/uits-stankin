import type { CSSProperties } from 'react';
import { DayPicker } from 'react-day-picker';
import { ru } from 'react-day-picker/locale';
import { portalDateParts } from '@shared/lib/portalDate';
import 'react-day-picker/style.css';

const PORTAL_COLORS = {
  '--rdp-accent-color': 'var(--color-primary)',
  '--rdp-accent-background-color': 'var(--color-secondary)',
} as CSSProperties;

export default function RussianCalendar({ selected, onSelect }: {
  selected?: Date;
  onSelect: (value: Date | undefined) => void;
}) {
  const { year, month, day } = portalDateParts(new Date());
  const today = new Date(year, month - 1, day, 12);
  return <DayPicker autoFocus mode="single" locale={ru} weekStartsOn={1} selected={selected}
    today={today} defaultMonth={selected ?? today} onSelect={onSelect} style={PORTAL_COLORS} />;
}
