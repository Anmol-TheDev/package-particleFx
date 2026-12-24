export type ParticleShape =
  | 'square'
  | 'circle'
  | 'triangle'
  | 'hexagon'
  | 'star'
  | 'diamond'
  | ((
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number
    ) => void);

export type ParticleFilter = 'none' | 'grayscale' | 'sepia' | 'invert';

export type ParticlePreset = 'fireworks' | 'snow' | 'galaxy' | 'rain';

export interface ParticleCanvasOptions {
  /** Distance between particles in pixels. Lower means more particles. */
  particleGap?: number;
  /** Strength of the push away from the mouse. */
  mouseForce?: number;
  /**
   * Damping applied to particle movement. Higher values make particles
   * heavier, so they return to their place more slowly.
   */
  gravity?: number;
  /** Amount of random movement. */
  noise?: number;
  /** Strength of the push when the canvas is clicked. */
  clickStrength?: number;
  /** Pixels, or a string using `px`, `%`, `vw`, `vh` or `rem`. */
  width?: number | string;
  /** Pixels, or a string using `px`, `%`, `vw`, `vh` or `rem`. */
  height?: number | string;
  imageSrc?: string;
  /** Rotates particle colors, in degrees. */
  hueRotation?: number;
  /** Multiplies particle colors. 1 leaves them unchanged. */
  brightness?: number;
  filter?: ParticleFilter;
  particleShape?: ParticleShape;
  /** When true, clicking creates a vortex instead of a push. */
  vortexMode?: boolean;
  preset?: ParticlePreset;
  /** Upper limit on the number of particles. */
  maxParticles?: number;
}

/** Options after defaults and presets have been applied. */
export type ResolvedParticleOptions = Required<
  Omit<ParticleCanvasOptions, 'preset'>
> &
  Pick<ParticleCanvasOptions, 'preset'>;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  isDead: boolean;
}

export interface Origin {
  x: number;
  y: number;
  color: [number, number, number, number];
}
