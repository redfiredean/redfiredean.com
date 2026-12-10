import type { Neighbour } from "@/components/Modal";

/** Where an item sits in its list, and the items either side of it. */
export function neighbours<T>(
  list: T[],
  isThis: (item: T) => boolean,
  link: (item: T) => { href: string; title: string },
): { index: number; total: number; prev: Neighbour; next: Neighbour } {
  const index = list.findIndex(isThis);
  return {
    index: Math.max(index, 0),
    total: list.length,
    prev: index > 0 ? link(list[index - 1]) : null,
    next: index >= 0 && index < list.length - 1 ? link(list[index + 1]) : null,
  };
}
