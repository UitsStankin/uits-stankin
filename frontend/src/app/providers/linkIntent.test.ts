import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { onLinkIntent } from './linkIntent';

const handle = vi.fn();
let stop: () => void;

beforeEach(() => {
  vi.useFakeTimers();
  handle.mockReset();
  document.body.innerHTML = `
    <a href="/news"><span>Новости</span></a>
    <a href="/teachers">Преподаватели</a>
    <a href="https://stankin.ru" target="_blank">СТАНКИН</a>
    <a href="/media/plan.pdf" download>План</a>
    <p>Текст</p>`;
  stop = onLinkIntent(handle);
});

afterEach(() => {
  stop();
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const at = (selector: string) => document.querySelector(selector) as Element;

describe('onLinkIntent', () => {
  it('сообщает адрес сразу при нажатии', () => {
    fireEvent.pointerDown(at('span'));

    expect(handle).toHaveBeenCalledExactlyOnceWith('/news');
  });

  it('при наведении ждёт и не считает ссылки, мимо которых провели', () => {
    fireEvent.pointerOver(at('span'));
    vi.advanceTimersByTime(30);
    fireEvent.pointerOver(at('a[href="/teachers"]'));
    vi.advanceTimersByTime(100);

    expect(handle).toHaveBeenCalledExactlyOnceWith('/teachers');
  });

  it('пропускает новые вкладки, файлы и обычный текст', () => {
    for (const selector of ['[target]', '[download]', 'p']) {
      fireEvent.pointerDown(at(selector));
      fireEvent.pointerOver(at(selector));
      vi.advanceTimersByTime(100);
    }

    expect(handle).not.toHaveBeenCalled();
  });
});
