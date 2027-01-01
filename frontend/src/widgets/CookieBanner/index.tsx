import { Button } from '@shared/ui/Button';
import Modal from '@shared/ui/Modal';
import { useCookieBanner } from './model/useCookieBanner';

export default function CookieBanner() {
  const { visible, accept, detailsOpen, setDetailsOpen } = useCookieBanner();
  if (!visible) return null;

  return (
    <section
      aria-label="Согласие на использование cookie-файлов"
      className="pointer-events-none fixed right-0 bottom-0 z-dropdown w-full max-w-[26.75rem] p-3 sm:p-6"
    >
      <div className="pointer-events-auto max-h-[50dvh] overflow-y-auto rounded-xl border border-default bg-white p-4 text-base text-text-heading shadow sm:p-5">
        <p>
          На нашем сайте используются файлы Cookie. Оставаясь на сайте, вы даёте своё{' '}
          <a
            href="#cookie-consent"
            aria-haspopup="dialog"
            className="underline underline-offset-2 hover:text-primary"
            onClick={(event) => {
              event.preventDefault();
              setDetailsOpen(true);
            }}
          >
            согласие на использование cookie-файлов
          </a>.
        </p>
        <Button className="mt-4" onClick={accept}>
          Соглашаюсь
        </Button>
      </div>
      {detailsOpen && (
        <Modal
          title="Согласие на использование файлов cookies"
          placement="center"
          onClose={() => setDetailsOpen(false)}
        >
          <p id="cookie-consent" className="pb-2 text-base text-text-heading">
            Продолжая использовать сайт, Вы даете согласие ФГАОУ ВО «МГТУ «СТАНКИН» на обработку файлов cookies и пользовательских данных, собираемых посредством агрегаторов статистики посетителей веб-сайтов в целях ведения статистики посещений сайта.
          </p>
        </Modal>
      )}
    </section>
  );
}
