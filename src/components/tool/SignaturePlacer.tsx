import { useRef, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { moveBox, resizeBox, type Corner, type Point, type SignatureBox } from '../../lib/signature-box.ts';
import { cn } from '../../lib/utils';

const HANDLES: Record<Corner, string> = {
  'top-left': '-top-2 -left-2 cursor-nwse-resize',
  'top-right': '-top-2 -right-2 cursor-nesw-resize',
  'bottom-left': '-bottom-2 -left-2 cursor-nesw-resize',
  'bottom-right': '-bottom-2 -right-2 cursor-nwse-resize',
};

type Drag = { corner: Corner } | { grip: Point };

interface SignaturePlacerProps {
  page: string;
  signature: string | null;
  box: SignatureBox;
  /** See `heightPerWidth` in `lib/signature-box.ts`. */
  ratio: number;
  onChange: (box: SignatureBox) => void;
}

/** Page preview on which the signature can be placed, dragged and resized. */
export default function SignaturePlacer({ page, signature, box, ratio, onChange }: SignaturePlacerProps) {
  const { t } = useTranslation();
  const drag = useRef<Drag | null>(null);

  const locate = (event: PointerEvent<HTMLElement>): Point => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100,
    };
  };

  const start = (event: PointerEvent<HTMLElement>) => {
    if (!signature || !(event.target instanceof HTMLElement)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = locate(event);
    const corner = event.target.dataset.corner as Corner | undefined;

    if (corner) {
      drag.current = { corner };
    } else if (event.target.closest('[data-signature]')) {
      drag.current = { grip: { x: point.x - box.x, y: point.y - box.y } };
    } else {
      // Pressing anywhere else brings the signature there, held by its middle.
      const grip = { x: box.width / 2, y: (box.width * ratio) / 2 };
      drag.current = { grip };
      onChange(moveBox(box, { x: point.x - grip.x, y: point.y - grip.y }, ratio));
    }
  };

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const point = locate(event);
    onChange('corner' in drag.current
      ? resizeBox(box, drag.current.corner, point.x, ratio)
      : moveBox(box, { x: point.x - drag.current.grip.x, y: point.y - drag.current.grip.y }, ratio));
  };

  const stop = () => { drag.current = null; };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border-2 border-border select-none',
        signature && 'cursor-crosshair touch-none',
      )}
      onPointerDown={start}
      onPointerMove={follow}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <img src={page} alt="" draggable={false} className="pointer-events-none block w-full" />
      {signature && (
        <div
          data-signature
          className="absolute cursor-move border-2 border-dashed border-blue-500"
          style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.width}%`, height: `${box.width * ratio}%` }}
        >
          <img src={signature} alt={t('fillAndSign.signatureAlt')} draggable={false} className="size-full" />
          {Object.entries(HANDLES).map(([corner, position]) => (
            <span
              key={corner}
              data-corner={corner}
              className={cn('absolute size-4 rounded-full border-2 border-white bg-blue-500 shadow', position)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
