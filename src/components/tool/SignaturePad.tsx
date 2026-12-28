import { useRef, type PointerEvent } from 'react';
import { Eraser } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SIGNATURE_SIZE } from './signature';
import { Button } from '../ui/button';

const PEN_WIDTH = 8;

/** Drawing surface for mouse, pen and touch. Reports the picture after every stroke. */
export default function SignaturePad({ onChange }: { onChange: (picture: string | null) => void }) {
  const { t } = useTranslation();
  const surface = useRef<HTMLCanvasElement>(null);

  const drawTo = (event: PointerEvent<HTMLCanvasElement>, begin: boolean) => {
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) return;
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * (canvas.width / bounds.width);
    const y = (event.clientY - bounds.top) * (canvas.height / bounds.height);

    if (begin) {
      context.beginPath();
      context.moveTo(x, y);
      Object.assign(context, { lineWidth: PEN_WIDTH, lineCap: 'round', lineJoin: 'round', strokeStyle: '#000' });
    }
    // Drawing on the first contact too turns a tap into a dot.
    context.lineTo(x, y);
    context.stroke();
  };

  const clear = () => {
    const canvas = surface.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black">{t('fillAndSign.drawSignature')}</h2>
        <Button variant="outline" onClick={clear}><Eraser aria-hidden /> {t('fillAndSign.clear')}</Button>
      </div>
      <canvas
        ref={surface}
        {...SIGNATURE_SIZE}
        aria-label={t('fillAndSign.drawSignature')}
        className="mx-auto w-full max-w-md cursor-crosshair touch-none rounded-lg border-2 border-border bg-white"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drawTo(event, true);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) drawTo(event, false);
        }}
        onPointerUp={(event) => onChange(event.currentTarget.toDataURL('image/png'))}
      />
    </div>
  );
}
