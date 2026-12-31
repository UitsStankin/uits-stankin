/** Кнопки страниц: одно действие — главное, остальные спокойные. */
const base =
  'inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const primaryButton = `${base} border border-primary bg-primary text-white hover:bg-primary/90 hover:text-white`;
export const secondaryButton = `${base} border border-default bg-white text-text-heading hover:border-primary hover:text-primary`;
export const dangerButton = `${base} border border-default bg-white text-danger hover:border-danger`;
