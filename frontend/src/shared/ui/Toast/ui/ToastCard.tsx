import { CheckCircle2, X, XCircle } from 'lucide-react';

import { cn } from '@shared/lib';
import type { ToastTone } from '@shared/store';

interface ToastCardProps {
  tone: ToastTone;
  text: string;
  onClose: () => void;
}

/** Плашка одного сообщения. Чистая: и текст, и закрытие приходят пропсами. */
export function ToastCard({ tone, text, onClose }: ToastCardProps) {
  const Icon = tone === 'success' ? CheckCircle2 : XCircle;

  return (
    <div
      className="pointer-events-auto flex w-full items-start gap-3 rounded border border-transparent bg-text-heading px-4 py-3 text-base text-white shadow-lg"
    >
      <Icon
        aria-hidden="true"
        className={cn('mt-0.5 size-5 shrink-0', tone === 'success' ? 'text-[#7fd6a6]' : 'text-[#ff9aa9]')}
      />

      <p className="min-w-0 flex-1 break-words">{text}</p>

      {/*
        Крестик обязателен: сообщение об отказе висит десять секунд,
        и загораживать таблицу всё это время оно не должно, если прочитано.
      */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Закрыть сообщение"
        className="-my-0.5 -mr-1.5 grid size-7 shrink-0 place-items-center rounded text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-white"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
