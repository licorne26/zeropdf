import { useTranslation } from 'react-i18next';
import {
  BASELINE_TO_MIDDLE, measureWatermark, toCssColor, WATERMARK_FONT_STACK, type WatermarkOptions,
} from '../../lib/pdf-watermark';
import { watermarkCenters } from '../../lib/watermark-layout.ts';

interface WatermarkPreviewProps {
  image: string;
  /** Page size in points. */
  page: { width: number; height: number };
  options: WatermarkOptions;
}

/** Draws the marks in PDF points on top of the page, using the layout of the real output. */
export default function WatermarkPreview({ image, page, options }: WatermarkPreviewProps) {
  const { t } = useTranslation();
  const { text, fontSize, color, opacity, rotation } = options;
  const centers = text ? watermarkCenters(page, measureWatermark(text, fontSize), options) : [];

  return (
    <svg
      role="img"
      aria-label={t('addWatermark.preview')}
      viewBox={`0 0 ${page.width} ${page.height}`}
      className="w-full rounded-lg border-2 border-border bg-white"
    >
      <image href={image} width={page.width} height={page.height} />
      <g
        fill={toCssColor(color)}
        fillOpacity={opacity}
        fontFamily={WATERMARK_FONT_STACK}
        fontSize={fontSize}
        fontWeight="bold"
        textAnchor="middle"
      >
        {centers.map(({ x, y }) => (
          <text
            key={`${x},${y}`}
            x={x}
            y={y + fontSize * BASELINE_TO_MIDDLE}
            transform={`rotate(${rotation} ${x} ${y})`}
          >
            {text}
          </text>
        ))}
      </g>
    </svg>
  );
}
