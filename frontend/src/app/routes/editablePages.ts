import type { EditablePageSlug } from '@shared/types';

/**
 * Редактируемые разделы: адрес → слаг раздела и заголовок страницы.
 *
 * Девять из тринадцати. У `home-before` и `home-after` собственного адреса
 * нет по контракту — их рисует главная. Контакты (F-32) и аспирантура
 * (F-34) стоят отдельными записями ниже: в оригинале вокруг их
 * редактируемых блоков была своя вёрстка — карта с соцсетями и таблица
 * аспирантов, — и парой «слаг + заголовок» такая страница не описывается.
 *
 * Адреса взяты из меню (`shared/config/navigation.ts`) и повторяют старый
 * портал. Заголовки — формулировки подписей из сида
 * `008-seed-editable-pages`, чтобы посетитель и модератор называли раздел
 * одинаково; сам `title` из ответа страница не рисует — контракт называет
 * его подписью для списка в админке, и в перенесённых строках он бывает
 * `null`.
 *
 * Обобщённого роута `/page/:slug` из оригинала нет намеренно: там на него
 * не вела ни одна ссылка, здесь он дал бы каждому разделу второй адрес —
 * дубль для поисковика, тот самый, от которого F-20 уходил у записей.
 * Слаг захардкожен здесь, а не разбирается из адреса: опечатка в нём —
 * ошибка компиляции по `EditablePageSlug`, а не рантаймовый `404`.
 */
export const EDITABLE_PAGES: ReadonlyArray<{
  path: string;
  slug: EditablePageSlug;
  heading: string;
}> = [
  {
    path: '/about/fields-of-study',
    slug: 'fields-of-study',
    heading: 'Направления подготовки',
  },
  {
    path: '/about/documents/department',
    slug: 'documents-department',
    heading: 'Нормативные документы кафедры',
  },
  {
    path: '/about/documents/university',
    slug: 'documents-university',
    heading: 'Нормативные документы университета',
  },
  {
    path: '/educational-activities/bachelor/edu-plans',
    slug: 'bachelor-edu-plans',
    heading: 'Бакалавриат: учебные планы',
  },
  {
    path: '/educational-activities/bachelor/graduate',
    slug: 'bachelor-graduate',
    heading: 'Бакалавриат: защита ВКР',
  },
  {
    path: '/educational-activities/bachelor/practices',
    slug: 'bachelor-practices',
    heading: 'Бакалавриат: практики',
  },
  {
    path: '/educational-activities/master/edu-plans',
    slug: 'master-edu-plans',
    heading: 'Магистратура: учебные планы',
  },
  {
    path: '/educational-activities/master/graduate',
    slug: 'master-graduate',
    heading: 'Магистратура: защита ВКР',
  },
  {
    path: '/educational-activities/master/practices',
    slug: 'master-practices',
    heading: 'Магистратура: практики',
  },
];
