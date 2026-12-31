import { useState, type ComponentProps } from 'react';
import { FileUp } from 'lucide-react';

import { cn } from '@shared/lib';

import { secondaryButton } from './buttonClass';

type FilePickerProps = Pick<ComponentProps<'input'>, 'id' | 'name' | 'accept' | 'disabled' | 'aria-describedby' | 'aria-invalid'> & {
  onSelect?: (file: File | null) => void;
};

/**
 * Выбор файла со своей подписью: родную кнопку браузер подписывает
 * на своём языке — «Choose File», «No file chosen».
 */
export function FilePicker({ onSelect, disabled, ...props }: FilePickerProps) {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <span className={cn(secondaryButton, 'relative overflow-hidden focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary', disabled && 'opacity-50')}>
        <FileUp aria-hidden className="size-4" />
        Выбрать файл
        <input
          {...props}
          type="file"
          disabled={disabled}
          // Не `sr-only`: прозрачное поле поверх кнопки принимает и клик, и перетащенный файл.
          className="absolute inset-0 cursor-pointer opacity-0 file:cursor-pointer"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            setFileName(file?.name ?? null);
            onSelect?.(file);
          }}
        />
      </span>
      <span className="min-w-0 break-words text-base text-text-default">{fileName ?? 'Файл не выбран'}</span>
    </div>
  );
}
