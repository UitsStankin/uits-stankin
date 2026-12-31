/**
 * `localStorage`, которого может не быть: при запрете данных сайта само
 * обращение к нему бросает исключение, и портал не открывался бы вовсе.
 * Без хранилища всё живёт до перезагрузки страницы.
 */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Запись запрещена — значение остаётся только в памяти страницы.
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Удалять нечего.
    }
  },
};
