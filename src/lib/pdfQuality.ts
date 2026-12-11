export const MAX_EXPORT_IMAGE_PAGES = 30;
export const MAX_EXPORT_IMAGE_PIXELS = 30_000_000;
export const MAX_EXPORT_IMAGE_PAGE_PIXELS = 12_000_000;
export const MAX_EXPORT_IMAGE_EDGE = 6_000;

export type PageImageEstimate = {
  width: number;
  height: number;
  pixels: number;
  effectiveDpi: number;
  scale: number;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function parsePageRanges(value: string, pageCount: number): number[] {
  if (!value.trim()) throw new Error('Enter one or more page numbers or ranges.');
  const pages = new Set<number>();
  for (const rawPart of value.split(',')) {
    const part = rawPart.trim();
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) throw new Error(`“${part}” is not a valid page number or range. Try 1-3, 5.`);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < 1 || start > pageCount || end > pageCount || end < start) {
      throw new Error(`Page range “${part}” is outside this PDF's 1–${pageCount} pages.`);
    }
    for (let page = start; page <= end; page += 1) pages.add(page - 1);
  }
  return [...pages].sort((a, b) => a - b);
}

export function estimatePageImage(widthPoints: number, heightPoints: number, dpi: number): PageImageEstimate {
  if (![widthPoints, heightPoints, dpi].every(Number.isFinite) || widthPoints <= 0 || heightPoints <= 0 || dpi <= 0) {
    throw new Error('Page dimensions and export resolution must be positive finite numbers.');
  }

  const requestedScale = dpi / 72;
  const edgeScale = MAX_EXPORT_IMAGE_EDGE / Math.max(widthPoints, heightPoints);
  const pixelScale = Math.sqrt(MAX_EXPORT_IMAGE_PAGE_PIXELS / (widthPoints * heightPoints));
  let scale = Math.min(requestedScale, edgeScale, pixelScale);
  let width = Math.ceil(widthPoints * scale);
  let height = Math.ceil(heightPoints * scale);
  while (width > MAX_EXPORT_IMAGE_EDGE || height > MAX_EXPORT_IMAGE_EDGE || width * height > MAX_EXPORT_IMAGE_PAGE_PIXELS) {
    scale *= 0.999;
    width = Math.ceil(widthPoints * scale);
    height = Math.ceil(heightPoints * scale);
  }
  return { width, height, pixels: width * height, effectiveDpi: scale * 72, scale };
}
