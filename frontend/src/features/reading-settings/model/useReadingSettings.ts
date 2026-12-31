import { useLayoutEffect, useState } from 'react';

const key = 'uits.reading-settings.v1';
export const sizes = [110, 125, 150] as const;
export type Settings = {
  size: (typeof sizes)[number];
  contrast: 'light' | 'dark';
  hideImages: boolean;
};

function loadSettings(): Settings | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      saved && sizes.includes(saved.size) &&
      (saved.contrast === 'light' || saved.contrast === 'dark') &&
      typeof saved.hideImages === 'boolean'
    ) {
      return saved;
    }
  } catch {
    // Повреждённые или недоступные настройки не мешают открыть сайт.
  }
  return null;
}

export function useReadingSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const [open, setOpen] = useState(false);

  // Корень документа охватывает и диалоги, которые React выводит в body.
  useLayoutEffect(() => {
    if (!settings) return;
    const root = document.documentElement;
    root.dataset.contrast = settings.contrast;
    root.dataset.fontSize = String(settings.size);
    root.toggleAttribute('data-hide-images', settings.hideImages);
    return () => {
      delete root.dataset.contrast;
      delete root.dataset.fontSize;
      root.removeAttribute('data-hide-images');
    };
  }, [settings]);

  function update(next: Settings | null) {
    setSettings(next);
    try {
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {
      // Настройки по-прежнему действуют на текущей странице.
    }
  }

  function show() {
    if (!settings) update({ size: 125, contrast: 'light', hideImages: false });
    setOpen(true);
  }

  function reset() {
    update(null);
    setOpen(false);
  }

  return { settings, open, show, close: () => setOpen(false), update, reset };
}
