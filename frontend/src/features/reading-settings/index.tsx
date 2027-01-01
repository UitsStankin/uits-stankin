import { Eye } from 'lucide-react';
import Modal from '@shared/ui/Modal';
import { useReadingSettings } from './model/useReadingSettings';
import { ReadingOptions } from './ui/ReadingOptions';
import './reading.css';

const title = 'Версия для слабовидящих';

export default function ReadingSettings() {
  const { settings, open, show, close, update, reset } = useReadingSettings();

  return (
    <>
      <button
        type="button"
        title={title}
        aria-label={title}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="ml-auto flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-2 rounded text-sm text-gray-900 hover:bg-gray-100 lg:px-2.5"
        onClick={show}
      >
        <Eye size={24} aria-hidden />
        <span className="hidden lg:inline">{title}</span>
      </button>
      {open && settings && (
        <Modal title={title} placement="center" onClose={close}>
          <ReadingOptions settings={settings} onChange={update} onReset={reset} onClose={close} />
        </Modal>
      )}
    </>
  );
}
