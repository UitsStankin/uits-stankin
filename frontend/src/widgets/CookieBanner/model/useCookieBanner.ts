import { useState } from 'react';

const key = 'uits.cookie-consent.v1';

function shouldShowBanner() {
  try {
    return localStorage.getItem(key) !== 'accepted';
  } catch {
    return true;
  }
}

export function useCookieBanner() {
  const [visible, setVisible] = useState(shouldShowBanner);
  const [detailsOpen, setDetailsOpen] = useState(false);

  function accept() {
    setVisible(false);
    try {
      localStorage.setItem(key, 'accepted');
    } catch {
      // Если запись запрещена, закрываем до перезагрузки.
    }
  }

  return { visible, accept, detailsOpen, setDetailsOpen };
}
