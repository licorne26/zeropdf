import { useState, type DragEvent, type KeyboardEvent } from 'react';
import { moveItem } from '../lib/reorder.ts';

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

/** Lets visitors sort a list by dragging, or with Alt and the arrow keys. */
export function useReorder<T>(items: T[], onChange: (items: T[]) => void) {
  const [dragged, setDragged] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);

  const stop = () => {
    setDragged(null);
    setTarget(null);
  };

  const itemProps = (index: number) => ({
    draggable: true,
    onDragStart: (event: DragEvent) => {
      event.dataTransfer.effectAllowed = 'move';
      setDragged(index);
    },
    onDragOver: (event: DragEvent) => {
      if (dragged === null) return;
      event.preventDefault();
      setTarget(index);
    },
    onDrop: (event: DragEvent) => {
      if (dragged === null) return;
      event.preventDefault();
      onChange(moveItem(items, dragged, index));
      stop();
    },
    onDragEnd: stop,
    onKeyDown: (event: KeyboardEvent) => {
      const step = STEPS[event.key];
      if (!event.altKey || !step) return;
      event.preventDefault();
      onChange(moveItem(items, index, index + step));
    },
  });

  return { itemProps, dragged, target: target === dragged ? null : target };
}
