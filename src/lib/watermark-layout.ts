/**
 * Where watermarks go on a page. Used for both the PDF and its on-screen preview so the
 * two cannot drift apart. Units are points, measured from the top-left corner.
 */

export interface WatermarkPlacement {
  position: 'center' | 'tiled';
  /** Shifts the tiles to the right. */
  tileOffsetX?: number;
  /** Shifts the tiles down. */
  tileOffsetY?: number;
}

interface Size {
  width: number;
  height: number;
}

const GAP_X = 100;
const GAP_Y = 120;

/** Positions along one axis that cover `length` plus `reach` on both sides. */
function repeat(length: number, step: number, offset: number, reach: number): number[] {
  const phase = ((offset % step) + step) % step;
  const positions: number[] = [];
  for (let at = phase - Math.ceil((phase + reach) / step) * step; at <= length + reach; at += step) {
    positions.push(at);
  }
  return positions;
}

/** Centre points of every mark. Marks are meant to be rotated around these points. */
export function watermarkCenters(page: Size, mark: Size, placement: WatermarkPlacement): { x: number; y: number }[] {
  if (placement.position === 'center') return [{ x: page.width / 2, y: page.height / 2 }];

  // A mark can stick out by half its diagonal in any direction once it is rotated.
  const reach = Math.hypot(mark.width, mark.height) / 2;
  const columns = repeat(page.width, mark.width + GAP_X, placement.tileOffsetX ?? 0, reach);
  const rows = repeat(page.height, mark.height + GAP_Y, placement.tileOffsetY ?? 0, reach);
  return rows.flatMap((y) => columns.map((x) => ({ x, y })));
}
