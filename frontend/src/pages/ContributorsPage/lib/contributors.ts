import chekanin from '../assets/chekanin-vladislav.jpg';
import malova from '../assets/malova-iana.jpg';

export interface Contributor {
  name: string;
  role: string;
  photo?: { src: string; width: number; height: number };
}

export const CONTRIBUTORS: readonly Contributor[] = [
  { name: 'Девятов В.Ф.', role: 'Разработчик интерфейса' },
  { name: 'Терещенко Т.А.', role: 'Разработчик серверной части' },
  {
    name: 'Малова Я.И.',
    role: 'Руководитель команды, разработчик клиентской и серверной частей',
    photo: { src: malova, width: 300, height: 306 },
  },
  {
    name: 'Чеканин В.А.',
    role: 'Руководитель',
    photo: { src: chekanin, width: 300, height: 300 },
  },
];
