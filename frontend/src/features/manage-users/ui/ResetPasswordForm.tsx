import type { FormEventHandler } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import { FormButtons } from '@shared/ui/FormButtons';
import { TextField } from '@shared/ui/FormFields';

import type { ResetPasswordFormValues } from '../model/useResetPasswordForm';

interface ResetPasswordFormProps {
  register: UseFormRegister<ResetPasswordFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
  fieldErrors: FieldErrors<ResetPasswordFormValues>;
  formError: string | null;
  isPending: boolean;
}

/** Новый пароль чужой учётки. Чистая форма, логика — в `useResetPasswordForm`. */
export function ResetPasswordForm({
  register,
  onSubmit,
  onCancel,
  fieldErrors,
  formError,
  isPending,
}: ResetPasswordFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <p className="text-base text-text-default">
        Старый пароль перестанет действовать. Пользователь выйдет из портала на всех устройствах.
      </p>

      <TextField
        id="reset-new-password"
        type="password"
        label="Новый пароль"
        autoComplete="new-password"
        error={fieldErrors.newPassword?.message}
        registration={register('newPassword')}
      />

      <TextField
        id="reset-confirm-password"
        type="password"
        label="Повтор пароля"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword?.message}
        registration={register('confirmPassword')}
      />

      <FormButtons
        submitLabel="Сменить пароль"
        pendingLabel="Меняем…"
        error={formError}
        isPending={isPending}
        onCancel={onCancel}
      />
    </form>
  );
}
