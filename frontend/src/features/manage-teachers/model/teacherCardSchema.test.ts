import { describe, expect, it } from 'vitest';

import { makeTeacher } from '@shared/api/mocks';

import { teacherCardSchema, teacherToFormValues } from './teacherCardSchema';

const values = teacherToFormValues(makeTeacher({ experience: 20 }));
const parse = (changes: Partial<typeof values>) => teacherCardSchema.safeParse({ ...values, ...changes });

describe('teacherCardSchema', () => {
  it('не пропускает стаж-опечатку', () => {
    expect(parse({ experience: '45' }).success).toBe(true);
    expect(parse({ experience: '200' }).error?.issues[0].message).toBe('Стаж — не больше 80 лет');
  });

  it('дописывает https:// к ссылке и отклоняет не ссылку', () => {
    expect(parse({ examScheduleGraduation: 'stankin.ru/a.pdf' }).data?.examScheduleGraduation)
      .toBe('https://stankin.ru/a.pdf');
    expect(parse({ examScheduleGraduation: '' }).success).toBe(true);
    expect(parse({ examScheduleGraduation: 'см. на кафедре' }).success).toBe(false);
  });
});
