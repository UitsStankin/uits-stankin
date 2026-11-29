import Modal from '@shared/ui/Modal';

import { useTeacherImport } from './model/useTeacherImport';
import { ImportTeachersForm } from './ui/ImportTeachersForm';

export function ImportTeachersDialog({ onClose }: { onClose: () => void }) {
  const state = useTeacherImport();

  return (
    <Modal title="Импорт преподавателей" onClose={onClose} isBusy={state.isPending}>
      <ImportTeachersForm state={state} />
    </Modal>
  );
}
