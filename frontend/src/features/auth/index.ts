/**
 * Публичный вход в фичу: снаружи берут отсюда, а не из model/ui напрямую.
 * Здесь только то, что кому-то нужно сегодня, — `useLogin` остаётся
 * внутренним, его вызывает сама фича.
 */
export { useAuth } from './model/useAuth';
export { authKeys } from './api/profileQuery';
export { useLogout } from './model/useLogout';
