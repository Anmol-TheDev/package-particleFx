type Unit = 'px' | 'vw' | 'vh' | 'rem' | '%';

export function parseValue(
  value: string | number
): { value: number; unit: Unit } | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { value, unit: 'px' } : null;
  }
  const match = value.trim().match(/^(\d+\.?\d*|\.\d+)(px|vw|vh|rem|%)?$/);
  if (!match) return null;
  return { value: parseFloat(match[1]), unit: (match[2] ?? 'px') as Unit };
}

/**
 * Converts a size option to whole pixels. `containerSize` is what `%` is
 * relative to. Sizes that can't be used fall back to `fallback`.
 */
export function convertToPx(
  value: string | number,
  containerSize: number,
  fallback: number
): number {
  const parsed = parseValue(value);
  if (!parsed) {
    console.warn(`Unsupported size "${value}", using ${fallback}px`);
    return fallback;
  }

  const px = Math.floor(toPixels(parsed.value, parsed.unit, containerSize));
  return px >= 1 ? px : fallback;
}

function toPixels(value: number, unit: Unit, containerSize: number): number {
  switch (unit) {
    case 'vw':
      return (value / 100) * window.innerWidth;
    case 'vh':
      return (value / 100) * window.innerHeight;
    case '%':
      return (value / 100) * containerSize;
    case 'rem':
      return (
        value * parseFloat(getComputedStyle(document.documentElement).fontSize)
      );
    default:
      return value;
  }
}

export function debounce(fn: () => void, wait = 200) {
  let timeout: number | undefined;
  return () => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(fn, wait);
  };
}
