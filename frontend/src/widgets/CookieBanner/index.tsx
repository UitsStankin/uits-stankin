import Modal from '@shared/ui/Modal';
import { useCookieBanner } from './model/useCookieBanner';

export default function CookieBanner() {
  const { visible, accept, detailsOpen, setDetailsOpen } = useCookieBanner();
  if (!visible) return null;

  return (
    <section
      aria-label="Согласие на использование cookie-файлов"
      className="pointer-events-none sticky bottom-0 z-dropdown ml-auto w-full max-w-[26.75rem] p-3 sm:p-6"
    >
      <div className="pointer-events-auto max-h-[50dvh] overflow-y-auto rounded-xl border border-[#e5e5e5] bg-white p-4 text-base leading-[1.2] text-[#1a1a1a] shadow-[0_8px_24px_rgba(0,0,0,0.18)] sm:px-6 sm:py-5">
        <p>
          На нашем сайте используются файлы Cookie. Оставаясь на сайте, вы даёте своё{' '}
          <a
            href="#cookie-consent"
            aria-haspopup="dialog"
            className="underline underline-offset-2 hover:text-blue-800"
            onClick={(event) => {
              event.preventDefault();
              setDetailsOpen(true);
            }}
          >
            согласие на использование cookie-файлов
          </a>.
        </p>
        <button
          type="button"
          className="mt-4 rounded-lg border border-[#d9d9d9] bg-[#f3f3f3] px-5 py-2 hover:bg-gray-200"
          onClick={accept}
        >
          Соглашаюсь
        </button>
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
