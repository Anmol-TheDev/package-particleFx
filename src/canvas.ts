import { ResolvedParticleOptions } from './types';
import { DEFAULT_HEIGHT, DEFAULT_WIDTH } from './config';
import { convertToPx } from './utils';

export function createCanvas(
  config: ResolvedParticleOptions,
  container: HTMLElement
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  canvas.style.maxWidth = '100%';
  canvas.style.height = 'auto';

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  container.appendChild(canvas);
  resizeCanvas(canvas, config, container);

  return { canvas, ctx };
}

/** Applies the configured size. Returns true if the canvas size changed. */
export function resizeCanvas(
  canvas: HTMLCanvasElement,
  config: ResolvedParticleOptions,
  container: HTMLElement
): boolean {
  // Hide the canvas while measuring so it can't stretch its own container.
  canvas.style.display = 'none';
  const { clientWidth, clientHeight } = container;
  canvas.style.display = 'block';

  const width = convertToPx(config.width, clientWidth, DEFAULT_WIDTH);
  const height = convertToPx(config.height, clientHeight, DEFAULT_HEIGHT);
  if (canvas.width === width && canvas.height === height) return false;

  canvas.width = width;
  canvas.height = height;
  return true;
}
