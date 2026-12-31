import { useState } from 'react';

import { safeStorage } from '@shared/lib/safeStorage';

const key = 'uits.cookie-consent.v1';

function shouldShowBanner() {
  return safeStorage.get(key) !== 'accepted';
}

export function useCookieBanner() {
  const [visible, setVisible] = useState(shouldShowBanner);
  const [detailsOpen, setDetailsOpen] = useState(false);

  function accept() {
    setVisible(false);
    safeStorage.set(key, 'accepted');
  }

  return { visible, accept, detailsOpen, setDetailsOpen };
}
