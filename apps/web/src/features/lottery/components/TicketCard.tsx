import './TicketCard.css';

import { useEffect, useRef } from 'react';

import type { Prize, Ticket } from '../../../types/types';

export type TicketCardProps = {
  ticket: Ticket;
  canScratch: boolean;
  isOpening: boolean;
  isAnyOpening: boolean;
  onRequestScratch: (ticket: Ticket) => void;
  onOpen: (ticket: Ticket) => Promise<void>;
  prize?: Prize;
};

const SCRATCH_RADIUS = 24;
const REVEAL_THRESHOLD = 0.1;

const TicketCard = ({
  ticket,
  canScratch,
  isOpening,
  isAnyOpening,
  onRequestScratch,
  onOpen,
  prize,
}: TicketCardProps) => {
  const isOpened = ticket.opened;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isScratching = useRef(false);
  const hasTriggered = useRef(false);
  const hasFetched = useRef(false);

  const resolvedPrize: Prize | undefined = ticket.prize ?? prize;
  const gradeText = resolvedPrize?.grade ?? '';
  const nameText = resolvedPrize?.name ?? '확인 중...';
  const title = isOpened ? gradeText : '결과는';
  const desc = isOpened ? nameText : '긁어서 확인하세요';

  useEffect(() => {
    if (isOpened) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const rootStyles = getComputedStyle(document.documentElement);
    const scratchFill = rootStyles.getPropertyValue('--ticket-scratch-fill').trim() || '#7a9fc8';

    ctx.fillStyle = scratchFill;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(desc, canvas.width / 2, canvas.height / 2 + 12);

    hasTriggered.current = false;
    hasFetched.current = false;
  }, [desc, gradeText, isOpened, title]);

  const getPos = (e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const scratchAt = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, SCRATCH_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  };

  const checkReveal = () => {
    if (hasTriggered.current) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) {
        cleared++;
      }
    }

    const ratio = cleared / (pixels.length / 4);

    if (ratio >= REVEAL_THRESHOLD) {
      hasTriggered.current = true;
      canvas.classList.add('ticket__scratch--revealing');
      canvas.addEventListener(
        'animationend',
        () => {
          canvas.style.display = 'none';
        },
        { once: true },
      );
    }
  };

  useEffect(() => {
    if (isOpened) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const triggerFetch = () => {
      if (!hasFetched.current) {
        hasFetched.current = true;
        void onOpen(ticket).catch(() => {
          hasFetched.current = false;
        });
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!canScratch) {
        onRequestScratch(ticket);
        return;
      }

      isScratching.current = true;
      triggerFetch();
      const pos = getPos(e, canvas);
      scratchAt(pos.x, pos.y);
      checkReveal();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isScratching.current) {
        return;
      }

      const pos = getPos(e, canvas);
      scratchAt(pos.x, pos.y);
      checkReveal();
    };

    const onMouseUp = () => {
      isScratching.current = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (!canScratch) {
        onRequestScratch(ticket);
        return;
      }

      isScratching.current = true;
      triggerFetch();
      const pos = getPos(e, canvas);
      scratchAt(pos.x, pos.y);
      checkReveal();
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (!isScratching.current) {
        return;
      }

      const pos = getPos(e, canvas);
      scratchAt(pos.x, pos.y);
      checkReveal();
    };

    const onTouchEnd = () => {
      isScratching.current = false;
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    };
  }, [canScratch, isOpened, onOpen, onRequestScratch, ticket]);

  return (
    <div className="ticket">
      <div className="ticket__base">
        <div className="result">
          <strong className="result__grade">{title}</strong>
          <br />
          <span className="result__name">{desc}</span>
        </div>
      </div>

      {!isOpened && <canvas ref={canvasRef} className="ticket__scratch" aria-hidden="true" />}

      {isAnyOpening && !isOpening && <div className="ticket__block" aria-hidden="true" />}
    </div>
  );
};

export default TicketCard;
