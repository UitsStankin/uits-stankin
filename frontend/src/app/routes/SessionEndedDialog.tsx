import { LOGIN_ROUTE } from '@shared/config/routes';
import { discardUnsavedChanges } from '@shared/lib';
import { clearSession } from '@shared/api';
import { Button } from '@shared/ui/Button';
import { primaryButton } from '@shared/ui/buttonClass';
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
        <Button onClick={leave}>
          Выйти без сохранения
        </Button>

        {isUnavailable ? (
          <Button variant="primary" onClick={onRetry}>
            Повторить
          </Button>
        ) : (
          <a
            href={LOGIN_ROUTE}
            target="_blank"
            rel="noopener"
            className={primaryButton}
          >
            Войти в новой вкладке
          </a>
        )}
      </div>
    </Modal>
  );
}
