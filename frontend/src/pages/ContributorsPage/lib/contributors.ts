import chekanin from '../assets/chekanin-vladislav.jpg';
import malova from '../assets/malova-iana.jpg';
import tereshchenko from '../assets/tereshchenko-timofei.jpg';

export interface Contributor {
  name: string;
  role: string;
  photo?: { src: string; width: number; height: number };
}

export const CONTRIBUTORS: readonly Contributor[] = [
  { name: 'Девятов В.Ф.', role: 'Разработчик клиентской части, дизайн и интерфейс' },
  {
    name: 'Терещенко Т.А.',
    role: 'Ведущий разработчик, серверная часть и инфраструктура',
    photo: { src: tereshchenko, width: 300, height: 300 },
  },
  {
    name: 'Малова Я.И.',
    role: 'Руководитель команды и разработчик первой версии портала',
    photo: { src: malova, width: 300, height: 306 },
  },
  {
    name: 'Чеканин В.А.',
    role: 'Руководитель проекта',
    photo: { src: chekanin, width: 300, height: 300 },
  },
];
