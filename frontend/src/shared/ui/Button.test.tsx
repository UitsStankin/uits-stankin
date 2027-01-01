import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
  it('по умолчанию не отправляет форму', () => {
    render(<Button>Отмена</Button>);

    expect(screen.getByRole('button', { name: 'Отмена' })).toHaveAttribute('type', 'button');
  });

  it('во время ожидания оставляет подпись на месте, а называет действие словами ожидания', () => {
    const onClick = vi.fn();

    render(
      <Button isPending pendingLabel="Сохраняем…" onClick={onClick}>
        Сохранить
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Сохраняем…' });
    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Сохранить')).toBeInTheDocument();
    expect(onClick).not.toHaveBeenCalled();
  });
});
