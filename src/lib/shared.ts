/** Browser helpers shared by every tool: naming, sizing, bundling and saving files. */

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** Human-readable size with at most two decimals, e.g. `1.5 KB`. */
export function formatBytes(bytes: number): string {
    let value = Math.max(0, bytes);
    let unit = 0;
    while (value >= 1024 && unit < SIZE_UNITS.length - 1) {
        value /= 1024;
        unit += 1;
    }
    return `${Number(value.toFixed(2))} ${SIZE_UNITS[unit]}`;
}

/** Derives an output name: `report.pdf` + `_rotated.pdf` → `report_rotated.pdf`. */
export function renamePdf(fileName: string, suffix: string): string {
    const stem = fileName.toLowerCase().endsWith('.pdf') ? fileName.slice(0, -4) : fileName;
    return stem + suffix;
}

export interface NamedBlob {
    fileName: string;
    blob: Blob;
}

/** Bundles files into one ZIP. JSZip is only fetched when somebody needs it. */
export async function zipFiles(files: NamedBlob[]): Promise<Blob> {
    const { default: JSZip } = await import('jszip');
    const archive = new JSZip();
    for (const { fileName, blob } of files) archive.file(fileName, blob);
    return archive.generateAsync({ type: 'blob' });
}

/** Hands a blob to the browser's download manager. */
export function downloadBlob(blob: Blob, fileName: string): void {
    const objectUrl = URL.createObjectURL(blob);
    const anchor = Object.assign(document.createElement('a'), {
        href: objectUrl,
        download: fileName,
        hidden: true,
    });
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    // Some browsers read the URL after click() returns, so release it later.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
}
