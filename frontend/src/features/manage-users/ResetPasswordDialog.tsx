import type { AdminUser } from '@shared/types';
import FormModal from '@shared/ui/FormModal';

import { useResetPasswordForm } from './model/useResetPasswordForm';
import { ResetPasswordForm } from './ui/ResetPasswordForm';

interface ResetPasswordDialogProps {
  user: AdminUser;
  onClose: () => void;
}

/** Окно сброса пароля: своя форма с одним паролем и повтором. */
export function ResetPasswordDialog({ user, onClose }: ResetPasswordDialogProps) {
  const form = useResetPasswordForm(user, onClose);

  return (
    <FormModal title={`Новый пароль для «${user.username}»`} onClose={onClose} isBusy={form.isPending}>
      {(requestClose) => (
        <ResetPasswordForm
          register={form.register}
          onSubmit={form.onSubmit}
          onCancel={requestClose}
          fieldErrors={form.fieldErrors}
          formError={form.formError}
          isPending={form.isPending}
        />
      )}
    </FormModal>
  );
}
