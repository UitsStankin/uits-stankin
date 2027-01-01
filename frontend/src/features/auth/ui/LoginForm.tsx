import { Input } from '@shared/ui/Controls';
import type { FormEventHandler } from 'react';
import { Link } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import { cn } from '@shared/lib';
import { Button } from '@shared/ui/Button';
import { iconButton } from '@shared/ui/buttonClass';
import { fieldLabel } from '@shared/ui/FormFields';
import { HOME_ROUTE } from '@shared/config/routes';
import { PageHeading } from '@shared/ui/PageHeading';
import type { LoginFormValues } from '../model/loginSchema';

interface LoginFormProps {
  register: UseFormRegister<LoginFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  /** Ошибки полей: и от zod, и разложенные из ответа сервера. */
  fieldErrors: FieldErrors<LoginFormValues>;
  /** Ошибка, не привязанная к полю. `null` — баннера нет. */
  formError: string | null;
  /** Почему открылась форма входа. `null` — объяснять нечего. */
  notice: string | null;
  isPending: boolean;
  /** Пауза после превышения лимита попыток: отправлять нечего смысла. */
  isBlocked: boolean;
  isPasswordVisible: boolean;
  onTogglePassword: () => void;
}

/**
 * Форма входа. Чистая: ничего не помнит, ничего не запрашивает и не решает,
 * что считать ошибкой, — всё приходит пропсами из `model/useLoginForm.ts`.
 */
export function LoginForm({
  register,
  onSubmit,
  fieldErrors,
  formError,
  notice,
  isPending,
  isBlocked,
  isPasswordVisible,
  onTogglePassword,
}: LoginFormProps) {
  return (
    // noValidate: проверяет zod, и сообщения у него русские и одинаковые
    // во всех браузерах, в отличие от встроенных подсказок.
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <PageHeading>Вход для персонала</PageHeading>
        <p className="mt-1 text-sm text-text-muted">
          Учётные записи заводит администратор кафедры.
        </p>
      </div>

      {notice && !formError && (
        <p role="status" className="rounded bg-success/10 px-3 py-2 text-base text-success">
          {notice}
        </p>
      )}

      {formError && (
        // role="alert" — экранный диктор прочитает сообщение сразу, не дожидаясь,
        // пока пользователь доберётся до него табом.
        <p role="alert" className="rounded bg-danger/10 px-3 py-2 text-base text-danger">
          {formError}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-username" className={fieldLabel}>
          Логин
        </label>
        <Input
          id="login-username"
          type="text"
          autoComplete="username"
          // Единственное поле ввода на странице, и пришли сюда ради него.
          autoFocus
          aria-invalid={fieldErrors.username !== undefined}
          aria-describedby={fieldErrors.username && 'login-username-error'}
          {...register('username')}
        />
        {fieldErrors.username && (
          <p id="login-username-error" className="text-sm text-danger">
            {fieldErrors.username.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-password" className={fieldLabel}>
          Пароль
        </label>
        <div className="relative">
          <Input
            id="login-password"
            type={isPasswordVisible ? 'text' : 'password'}
            autoComplete="current-password"
            aria-invalid={fieldErrors.password !== undefined}
            aria-describedby={fieldErrors.password && 'login-password-error'}
            className="pr-10"
            {...register('password')}
          />
          <button
            type="button"
            onClick={onTogglePassword}
            // Кнопка внутри формы: без type="button" она отправляла бы форму.
            aria-label={isPasswordVisible ? 'Скрыть пароль' : 'Показать пароль'}
            aria-pressed={isPasswordVisible}
            className={cn(iconButton, 'absolute top-1 right-1')}
          >
            {isPasswordVisible ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="login-password-error" className="text-sm text-danger">
            {fieldErrors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        disabled={isBlocked}
        isPending={isPending}
        pendingLabel="Входим…"
      >
        Войти
      </Button>

      <Link
        to={HOME_ROUTE}
        className="text-center text-sm text-text-muted transition-colors hover:text-primary"
      >
        Вернуться на сайт кафедры
      </Link>
    </form>
  );
}
