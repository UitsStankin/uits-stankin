import ConfirmDialog from './ConfirmDialog';

/** «Уйти без сохранения?» — один вопрос и у страниц, и у окон с формами. */
export default function LeaveDialog({
  onStay,
  onLeave,
}: {
  onStay: () => void;
  onLeave: () => void;
}) {
  return (
    <ConfirmDialog
      title="Уйти без сохранения?"
      description="Несохранённые изменения в форме пропадут."
      confirmLabel="Уйти"
      onConfirm={onLeave}
      onCancel={onStay}
    />
  );
}
