import { TeacherCardSkeleton } from '@entities/teacher';

/**
 * Заглушка на время первой загрузки.
 *
 * Скелет, а не «Загрузка...»: он занимает столько же места, сколько займут
 * карточки, и страница не прыгает в момент ответа. Шесть силуэтов — два
 * ряда по три на широком экране: до первого экрана всё равно видно около
 * того, а рисовать двадцать невидимых незачем.
 *
 * Раскладка повторяет `TeacherGrid` вплоть до брейкпоинтов — иначе в момент
 * ответа сетка перестроится и страница дёрнется.
 */
export function TeacherGridSkeleton() {
  return (
    <div
      role="status"
      className="grid animate-pulse grid-cols-1 gap-gutter-sm sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {/* Серые прямоугольники диктору ничего не говорят — для него
          загрузка проговаривается словами. */}
      <span className="sr-only">Загрузка списка преподавателей</span>

      {[0, 1, 2, 3, 4, 5].map((index) => (
        <TeacherCardSkeleton key={index} />
      ))}
    </div>
  );
}
