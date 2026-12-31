import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Без этого `text-h4` принимается за цвет, и любой цвет рядом его вытесняет.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
