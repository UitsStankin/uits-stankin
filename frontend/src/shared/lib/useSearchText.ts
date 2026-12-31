import { useEffect, useRef, useState } from 'react';

/**
 * Пауза между последней нажатой клавишей и запросом: без неё «чеканин»
 * стоил бы семи запросов.
 */
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Поле поиска над сохранённым запросом: что набрано и когда это уезжает
 * в хранилище. Где запрос лежит, решает вызывающий: `useUrlSearch` держит
 * его в адресе, `useHiddenSearch` — в записи истории браузера.
 *
 * `written` помнит последнее сохранённое отсюда значение. Совпало — правку
 * поля не трогаем, это эхо собственной записи; не совпало — запрос сменил
 * кто-то другой («назад», ссылка), и поле обязано его догнать.
 */
export function useSearchText(stored: string, save: (value: string, replace: boolean) => void) {
  const [text, setText] = useState(stored);
  const written = useRef(stored);
  const latestSave = useRef(save);

  useEffect(() => {
    latestSave.current = save;
  });

  useEffect(() => {
    if (stored === written.current) return;

    written.current = stored;
    setText(stored);
  }, [stored]);

  useEffect(() => {
    const next = text.trim();
    if (next === written.current) return;

    const timer = setTimeout(() => {
      // Первый запрос — новой записью в истории, чтобы «назад» вернуло
      // к полному списку. Уточнения — заменой, иначе история зарастает
      // состояниями «че», «чек», «чека».
      const replace = written.current !== '';

      written.current = next;
      latestSave.current(next, replace);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [text]);

  /** Очистка — сразу, без паузы. */
  function clear() {
    setText('');
    written.current = '';
    latestSave.current('', true);
  }

  return { text, setText, clear };
}
