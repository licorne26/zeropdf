/**
 * Geometry of the signature placed on a page. All values are percentages of the page's
 * width or height, so a placement survives window resizes and maps directly to the PDF.
 */

export interface Point {
  x: number;
  y: number;
}

export interface SignatureBox extends Point {
  /** Share of the page width. The height follows from the picture's proportions. */
  width: number;
}

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const MIN_WIDTH = 5;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Percent of page height covered per percent of page width. */
export function heightPerWidth(picture: { width: number; height: number }, page: { width: number; height: number }) {
  return (picture.height / picture.width) * (page.width / page.height);
}

/** Moves the box so that its top-left corner is as close to `target` as the page allows. */
export function moveBox(box: SignatureBox, target: Point, ratio: number): SignatureBox {
  return {
    ...box,
    x: clamp(target.x, 0, 100 - box.width),
    y: clamp(target.y, 0, 100 - box.width * ratio),
  };
}

/** Drags one corner to `pointerX` while the opposite corner stays where it is. */
export function resizeBox(box: SignatureBox, corner: Corner, pointerX: number, ratio: number): SignatureBox {
  const growsLeft = corner.endsWith('left');
  const growsUp = corner.startsWith('top');
  const fixed: Point = {
    x: growsLeft ? box.x + box.width : box.x,
    y: growsUp ? box.y + box.width * ratio : box.y,
  };
  const room = Math.min(
    growsLeft ? fixed.x : 100 - fixed.x,
    (growsUp ? fixed.y : 100 - fixed.y) / ratio,
  );
  const wanted = growsLeft ? fixed.x - pointerX : pointerX - fixed.x;
  const width = Math.min(Math.max(wanted, MIN_WIDTH), room);
  return {
    width,
    x: growsLeft ? fixed.x - width : fixed.x,
    y: growsUp ? fixed.y - width * ratio : fixed.y,
  };
}
