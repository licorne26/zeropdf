/** Returns a copy with the item at `from` moved to `to`. Out-of-range moves change nothing. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  if (from === to || !(from in next) || !(to in next)) return next;
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
