import { ParticleCanvasOptions, ResolvedParticleOptions } from './types';
import { presets } from './presets';
import { createDefaultImage } from './image';

const MIN_PARTICLE_GAP = 1;

const defaults: Omit<ResolvedParticleOptions, 'imageSrc'> = {
  particleGap: 4,
  mouseForce: 30,
  gravity: 0.08,
  noise: 10,
  clickStrength: 100,
  width: 400,
  height: 400,
  hueRotation: 0,
  brightness: 1,
  filter: 'none',
  particleShape: 'square',
  vortexMode: false,
  maxParticles: 30000,
};

export const DEFAULT_WIDTH = defaults.width as number;
export const DEFAULT_HEIGHT = defaults.height as number;

export function createConfig(
  options: ParticleCanvasOptions
): ResolvedParticleOptions {
  return applyOptions(
    { ...defaults, imageSrc: options.imageSrc ?? createDefaultImage() },
    options
  );
}

/**
 * Returns `current` with `options` applied on top. A preset sets its own
 * values first, so options passed alongside it win. Options that are
 * undefined are ignored instead of wiping the current value.
 */
export function applyOptions(
  current: ResolvedParticleOptions,
  options: ParticleCanvasOptions
): ResolvedParticleOptions {
  const presetValues = options.preset ? presets[options.preset] : undefined;
  const next = {
    ...current,
    ...presetValues,
    ...withoutUndefined(options),
  };

  next.particleGap = Math.max(
    MIN_PARTICLE_GAP,
    finiteOr(next.particleGap, current.particleGap)
  );
  next.maxParticles = Math.max(
    0,
    Math.floor(finiteOr(next.maxParticles, current.maxParticles))
  );
  return next;
}

function withoutUndefined(
  options: ParticleCanvasOptions
): ParticleCanvasOptions {
  return Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined)
  );
}

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}
