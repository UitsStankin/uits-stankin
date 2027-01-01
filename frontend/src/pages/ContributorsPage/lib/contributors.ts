import chekanin from '../assets/chekanin-vladislav.jpg';
import malova from '../assets/malova-iana.jpg';
import tereshchenko from '../assets/tereshchenko-timofei.jpg';

export interface Contributor {
  name: string;
  role: string;
  photo?: { src: string; width: number; height: number };
}

export const CONTRIBUTORS: readonly Contributor[] = [
  {
    name: 'Чеканин Владислав Александрович',
    role: 'Руководитель проекта',
    photo: { src: chekanin, width: 300, height: 300 },
  },
  {
    name: 'Малова Яна Игоревна',
    role: 'Руководитель команды и разработчик первой версии портала',
    photo: { src: malova, width: 300, height: 306 },
  },
  {
    name: 'Терещенко Тимофей Александрович',
    role: 'Ведущий разработчик, серверная часть и инфраструктура',
    photo: { src: tereshchenko, width: 300, height: 300 },
  },
  { name: 'Девятов Владимир Фёдорович', role: 'Разработчик клиентской части, дизайн и интерфейс' },
];
