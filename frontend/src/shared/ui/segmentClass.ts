import { cn } from '@shared/lib/cn';

export const segmentTrack = 'flex w-fit max-w-full flex-wrap rounded-lg bg-track p-[3px]';

export function segmentItem(isActive: boolean) {
  return cn(
    'steady min-h-[2.125rem] cursor-pointer place-content-center justify-items-center rounded-[7px] px-3.5 text-center text-base transition-colors duration-120',
    isActive ? 'bg-white font-bold text-primary shadow-sm' : 'text-text-default hover:text-text-heading',
  );
}
