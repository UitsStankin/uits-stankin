/**
 * Адрес страницы из поля ввода. Без схемы дописывается `https://` — иначе
 * браузер считает `example.ru` страницей самого портала. `null` — это
 * не адрес: опечатка или чужая схема вроде `javascript:`.
 */
export function toWebUrl(text: string): string | null {
  const value = text.trim();
  // Путь внутри портала — законный адрес: так ссылаются на загруженный файл.
  if (value === '' || /^\/(?!\/)/.test(value)) return value;

  const hasScheme = /^[a-z][a-z\d+.-]*:(?!\d)/i.test(value);
  const address = hasScheme ? value : `https://${value.replace(/^\/\//, '')}`;
  if (!/^https?:\/\//i.test(address) || /\s/.test(address) || !URL.canParse(address)) return null;

  return new URL(address).hostname.includes('.') ? address : null;
}
