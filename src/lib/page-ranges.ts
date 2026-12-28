/** Conversion between page selections and text such as `1-3, 5`. Pages are 1-based. */

const RANGE_TOKEN = /^(\d+)(?:\s*-\s*(\d+))?$/;

export function allPages(count: number): number[] {
    return Array.from({ length: count }, (_, index) => index + 1);
}

/** Sorted, unique pages selected by `text`, or `null` when it is empty or not usable. */
export function parsePageRange(text: string, pageCount: number): number[] | null {
    const selected = new Set<number>();

    for (const token of text.split(',').map((piece) => piece.trim())) {
        if (token === '') continue;
        const match = RANGE_TOKEN.exec(token);
        if (!match) return null;

        const first = Number(match[1]);
        const last = Number(match[2] ?? match[1]);
        if (first < 1 || last < first || last > pageCount) return null;
        for (let page = first; page <= last; page += 1) selected.add(page);
    }

    return selected.size > 0 ? [...selected].sort((a, b) => a - b) : null;
}

/** Inverse of {@link parsePageRange}: `[1, 2, 3, 5]` → `1-3,5`. Expects sorted input. */
export function formatPageRange(pages: number[]): string {
    const runs: [first: number, last: number][] = [];
    for (const page of pages) {
        const run = runs.at(-1);
        if (run && run[1] === page - 1) run[1] = page;
        else runs.push([page, page]);
    }
    return runs.map(([first, last]) => (first === last ? `${first}` : `${first}-${last}`)).join(',');
}
