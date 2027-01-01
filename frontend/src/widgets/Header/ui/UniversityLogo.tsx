import color from '../assets/stankin-logo.svg';
import black from '../assets/stankin-logo-black.svg';
import white from '../assets/stankin-logo-white.svg';
import { cn } from '@shared/lib';

import { LOGO_HEIGHT } from '../lib/logoHeight';
import './universityLogo.css';

const image = `${LOGO_HEIGHT} w-auto object-contain object-left`;

export function UniversityLogo({ className }: { className?: string }) {
  return (
    <a
      href="https://stankin.ru"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="СТАНКИН — официальный сайт (в новой вкладке)"
      className={cn('university-logo flex min-w-0 items-center', className)}
    >
      <img src={color} alt="" width={320} height={96} data-contrast-logo="none" className={image} />
      <img src={black} alt="" width={320} height={95} data-contrast-logo="light" className={image} />
      <img src={white} alt="" width={320} height={95} data-contrast-logo="dark" className={image} />
      <span className="hidden text-[15px] font-bold">СТАНКИН</span>
    </a>
  );
}
