import { useState, type ReactNode } from 'react';

import { hasUnsavedChanges } from '@shared/lib';

import LeaveDialog from './LeaveDialog';
import Modal from './Modal';

interface FormModalProps {
  title: string;
  /** Закрыть окно без вопросов: после сохранения или согласия уйти. */
  onClose: () => void;
  isBusy?: boolean;
  /** Форма. Её «Отмена» получает тот же вопрос, что крестик и Escape. */
  children: (requestClose: () => void) => ReactNode;
}

/**
 * Окно с формой: Escape, клик мимо, крестик и «Отмена» спрашивают, если
 * в форме есть несохранённое. Сторож страниц (`UnsavedChangesGuard`)
 * сюда не достаёт: закрытие окна — не переход, адрес не меняется.
 */
export default function FormModal({ title, onClose, isBusy, children }: FormModalProps) {
  const [isAsking, setAsking] = useState(false);

  function requestClose() {
    if (hasUnsavedChanges()) setAsking(true);
    else onClose();
  }

  return (
    <>
      <Modal title={title} onClose={requestClose} isBusy={isBusy}>
        {children(requestClose)}
      </Modal>

      {isAsking && <LeaveDialog onStay={() => setAsking(false)} onLeave={onClose} />}
    </>
  );
}
