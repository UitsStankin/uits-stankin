import { LOGIN_ROUTE } from '@shared/config/routes';
import { discardUnsavedChanges } from '@shared/lib';
import { clearSession } from '@shared/api';
import Modal from '@shared/ui/Modal';

interface SessionEndedDialogProps {
  /** Вход подтвердить не вышло: сервер не ответил. */
  isUnavailable: boolean;
  onRetry: () => void;
}

/**
 * Сессия закончилась, пока в форме лежит несохранённое. Форма остаётся
 * под окном: после входа в соседней вкладке эта получает сессию сама,
 * окно закрывается, и сохранить можно ещё раз.
 */
export function SessionEndedDialog({ isUnavailable, onRetry }: SessionEndedDialogProps) {
  function leave() {
    discardUnsavedChanges();
    clearSession();
  }

  return (
    <Modal title="Сессия закончилась" onClose={leave} placement="center" isClosable={false}>
      <p className="text-base text-text-default">
        Изменения не сохранены, но форма осталась открытой. Войдите в новой вкладке, вернитесь
        сюда и сохраните ещё раз.
      </p>

      {isUnavailable && (
        <p role="alert" className="mt-3 text-base text-danger">
          Сервер не ответил, вход подтвердить не удалось.
        </p>
      )}

      <div className="mt-gutter flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={leave}
          className="rounded border border-default px-4 py-2 text-base font-bold text-text-default transition-colors hover:bg-background-default"
        >
          Выйти без сохранения
        </button>

        {isUnavailable ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded bg-primary px-4 py-2 text-base font-bold text-white transition-colors hover:bg-primary/90"
          >
            Повторить
          </button>
        ) : (
          <a
            href={LOGIN_ROUTE}
            target="_blank"
            rel="noopener"
            className="rounded bg-primary px-4 py-2 text-base font-bold text-white transition-colors hover:bg-primary/90"
          >
            Войти в новой вкладке
          </a>
        )}
      </div>
    </Modal>
  );
}
