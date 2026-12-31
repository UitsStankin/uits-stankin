import black from '../assets/stankin-logo-black.png';
import white from '../assets/stankin-logo-white.png';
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
      <img src={black} alt="" width={320} height={102} />
      <img src={white} alt="" width={320} height={102} />
      <span className="hidden text-[15px] font-bold">СТАНКИН</span>
    </a>
  );
}
