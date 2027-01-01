import { useEffect } from 'react';

import { useAuth } from '@features/auth';

import { warmUp } from './warmUp';

export function BackgroundLoading() {
  const { isAuthenticated, canEdit } = useAuth();
  const audience = canEdit ? 'moderator' : isAuthenticated ? 'staff' : 'all';

  useEffect(() => warmUp(audience), [audience]);

  return null;
}
