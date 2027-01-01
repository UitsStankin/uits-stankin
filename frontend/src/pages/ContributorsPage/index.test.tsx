import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DEFAULT_AVATAR_URL } from '@shared/config/avatar';
import { renderWithProviders } from '@/test/render';
import ContributorsPage from './index';

describe('Благодарности', () => {
  it('показывает только четырёх участников в согласованном порядке', () => {
    renderWithProviders(<ContributorsPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Благодарности' })).toBeVisible();
    expect(screen.getByText('Спасибо всем, кто помог создать портал кафедры.')).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 2 }).map((node) => node.textContent)).toEqual([
      'Чеканин Владислав Александрович',
      'Малова Яна Игоревна',
      'Терещенко Тимофей Александрович',
      'Девятов Владимир Фёдорович',
    ]);
    const cards = screen.getAllByRole('listitem');
    expect(cards).toHaveLength(4);
    expect(within(cards[0]).getByText('Руководитель проекта')).toBeVisible();
    expect(within(cards[1]).getByText('Руководитель команды и разработчик первой версии портала')).toBeVisible();
    expect(within(cards[2]).getByText('Ведущий разработчик, серверная часть и инфраструктура')).toBeVisible();
    expect(within(cards[3]).getByText('Разработчик клиентской части, дизайн и интерфейс')).toBeVisible();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('показывает фотографии участников и заглушку там, где снимка нет', () => {
    const { container } = renderWithProviders(<ContributorsPage />);
    const photos = Array.from(container.querySelectorAll('img'));
    expect(photos.map((img) => img.getAttribute('src'))).toEqual([
      expect.stringContaining('chekanin-vladislav'), expect.stringContaining('malova-iana'),
      expect.stringContaining('tereshchenko-timofei'), DEFAULT_AVATAR_URL,
    ]);
    for (const photo of photos) {
      expect(photo).toHaveAttribute('alt', '');
      expect(photo).toHaveAttribute('loading', 'lazy');
      expect(photo).toHaveAttribute('width');
      expect(photo).toHaveAttribute('height');
    }
  });
});
