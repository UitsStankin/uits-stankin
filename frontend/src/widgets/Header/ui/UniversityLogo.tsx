import color from '../assets/stankin-logo.svg';
import black from '../assets/stankin-logo-black.svg';
import white from '../assets/stankin-logo-white.svg';
import './universityLogo.css';

export function UniversityLogo() {
  return (
    <a
      href="https://stankin.ru"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="СТАНКИН — официальный сайт (в новой вкладке)"
      className="university-logo flex min-h-[44px] w-[112px] min-w-0 items-center sm:w-[144px]"
    >
      <img src={color} alt="" width={320} height={96} data-contrast-logo="none" />
      <img src={black} alt="" width={320} height={95} data-contrast-logo="light" />
      <img src={white} alt="" width={320} height={95} data-contrast-logo="dark" />
      <span className="hidden text-[15px] font-bold">СТАНКИН</span>
    </a>
  );
}
