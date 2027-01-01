import { useEffect, useId, useRef, useState, type ToggleEvent } from 'react';
import { flushSync } from 'react-dom';

const EDGE = 8;
const GAP = 4;

interface PopupOptions {
  align?: 'start' | 'end';
  isFieldWide?: boolean;
  maxHeight?: number;
  onOpen?: () => void;
  onClose?: () => void;
}

export function usePopup<Anchor extends HTMLElement>({
  align = 'start',
  isFieldWide = false,
  maxHeight = 320,
  onOpen,
  onClose,
}: PopupOptions = {}) {
  const id = useId();
  const anchorRef = useRef<Anchor>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useState(false);

  function place() {
    const anchor = anchorRef.current;
    const popup = popupRef.current;
    if (!anchor || !popup) return;

    const rect = anchor.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const below = clientHeight - rect.bottom - GAP - EDGE;
    const above = rect.top - GAP - EDGE;
    const goesUp = below < Math.min(maxHeight, popup.scrollHeight || maxHeight) && above > below;
    const { style } = popup;

    style.maxHeight = `${String(Math.min(maxHeight, Math.max(goesUp ? above : below, 160)))}px`;
    style.maxWidth = `${String(clientWidth - 2 * EDGE)}px`;
    if (isFieldWide) style.width = `${String(rect.width)}px`;

    if (align === 'end') {
      style.left = 'auto';
      style.right = `${String(Math.max(EDGE, clientWidth - rect.right))}px`;
    } else {
      const width = isFieldWide ? rect.width : popup.offsetWidth;
      style.left = `${String(Math.max(EDGE, Math.min(rect.left, clientWidth - width - EDGE)))}px`;
    }
    style.top = goesUp ? 'auto' : `${String(rect.bottom + GAP)}px`;
    style.bottom = goesUp ? `${String(clientHeight - rect.top + GAP)}px` : 'auto';
  }

  useEffect(() => {
    if (!isOpen) return;

    const placeOnScroll = (event: Event) => {
      if (event.target instanceof Node && popupRef.current?.contains(event.target)) return;
      place();
    };
    window.addEventListener('scroll', placeOnScroll, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', placeOnScroll, true);
      window.removeEventListener('resize', place);
    };
  });

  return {
    isOpen,
    anchorRef,
    popupRef,
    close: () => popupRef.current?.hidePopover(),
    triggerProps: { popoverTarget: id, 'aria-expanded': isOpen },
    popupProps: {
      id,
      popover: 'auto' as const,
      onBeforeToggle: (event: ToggleEvent) => {
        if (event.target !== event.currentTarget) return;
        flushSync(() => setOpen(event.newState === 'open'));
        if (event.newState === 'open') place();
      },
      onToggle: (event: ToggleEvent) => {
        if (event.target !== event.currentTarget) return;
        if (event.newState === 'open') {
          place();
          onOpen?.();
        } else {
          onClose?.();
        }
      },
    },
  };
}
