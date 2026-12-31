import { isApiError } from '@shared/api';

export function mutationMessage(error: Error | null) {
  if (!error) return null;
  const fields = isApiError(error) ? Object.values(error.errors ?? {}).flat() : [];
  return fields.length ? fields.join('. ') : error.message;
}
