import { Button } from './Button';

interface FormButtonsProps {
  submitLabel?: string;
  pendingLabel?: string;
  /** Отказ, не привязанный к полю: сеть, `500`. */
  error: string | null;
  isPending: boolean;
  onCancel: () => void;
}

/**
 * Низ формы: «Сохранить», «Отмена» и отказ сервера над ними.
 *
 * Отказ стоит у кнопки, а не в начале формы: в длинной форме начало
 * к моменту нажатия за верхним краем экрана, и кажется, что кнопка
 * не сработала.
 */
export function FormButtons({
  submitLabel = 'Сохранить',
  pendingLabel = 'Сохраняем…',
  error,
  isPending,
  onCancel,
}: FormButtonsProps) {
  return (
    <div className="flex flex-col gap-3">
      <FormError message={error} />

      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary" isPending={isPending} pendingLabel={pendingLabel}>
          {submitLabel}
        </Button>

        <Button onClick={onCancel} disabled={isPending}>
          Отмена
        </Button>
      </div>
    </div>
  );
}

/** Баннер отказа, не привязанного к полю. */
export function FormError({ message }: { message: string | null }) {
  if (message === null) return null;

  return (
    <p role="alert" className="rounded bg-danger/10 px-3 py-2 text-base text-danger">
      {message}
    </p>
  );
}
