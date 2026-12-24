import { presets } from './presets';
import { createDefaultImage } from './image';
import {
  Origin,
  Particle,
  ParticleCanvasOptions,
  ResolvedParticleOptions,
} from './types';
import { drawParticle, particleColor, updateParticle } from './particle';
import { createCanvas, resizeCanvas } from './canvas';
import { setupEventListeners, removeEventListeners } from './events';
import { applyOptions, createConfig } from './config';

export { presets };
export type {
  Particle,
  ParticleCanvasOptions,
  ParticleFilter,
  ParticlePreset,
  ParticleShape,
  ResolvedParticleOptions,
} from './types';

export class ParticleCanvas {
  private container: HTMLElement;
  public canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Particle[] = [];
  private origins: Origin[] = [];
  private colors: string[] = [];
  public mouse = { x: 0, y: 0, active: false };
  public vortex = { x: 0, y: 0, active: false };
  private animationId: number | null = null;
  private img = new Image();
  private imageReady = false;
  private paused = false;
  private destroyed = false;
  private config: ResolvedParticleOptions;
  private speed = 0;
  private gravityFactor = 0;

  constructor(
    containerElement: HTMLElement,
    options: ParticleCanvasOptions = {}
  ) {
    this.container = containerElement;
    this.config = createConfig(options);
    this.init();
  }

  private init() {
    const { canvas, ctx } = createCanvas(this.config, this.container);
    this.canvas = canvas;
    this.ctx = ctx;
    setupEventListeners(this, this.canvas);
    this.loadImage();
  }

  private loadImage() {
    this.imageReady = false;
    this.img.crossOrigin = 'Anonymous';
    this.img.onload = () => {
      this.imageReady = true;
      this.initParticles();
      if (!this.paused) this.startAnimation();
    };
    this.img.onerror = () => {
      console.warn('Failed to load image, using default');
      this.img.onerror = null;
      this.img.src = createDefaultImage();
    };
    this.img.src = this.config.imageSrc;
  }

  private initParticles() {
    if (!this.canvas || !this.imageReady) return;

    this.origins = this.sampleImage(this.canvas.width, this.canvas.height);
    this.updateColors();
    // While paused nothing moves particles into place, so start them there.
    const scatter = this.paused ? 0 : 100;
    this.particles = this.origins.map((origin) => ({
      x: origin.x + (Math.random() - 0.5) * scatter,
      y: origin.y + (Math.random() - 0.5) * scatter,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      targetX: origin.x,
      targetY: origin.y,
      isDead: false,
    }));

    this.speed = Math.log(Math.max(2, this.particles.length)) / 10;
    this.updateGravityFactor();
    this.renderIfPaused();
  }

  private sampleImage(width: number, height: number): Origin[] {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return [];

    tempCtx.drawImage(this.img, 0, 0, width, height);
    const { data } = tempCtx.getImageData(0, 0, width, height);

    const { particleGap, maxParticles } = this.config;
    const origins: Origin[] = [];
    for (let y = 0; y < height; y += particleGap) {
      for (let x = 0; x < width; x += particleGap) {
        // The gap can be fractional, but pixels are whole
        const index = (Math.floor(x) + Math.floor(y) * width) * 4;
        const alpha = data[index + 3];
        if (alpha > 0) {
          origins.push({
            x,
            y,
            color: [data[index], data[index + 1], data[index + 2], alpha],
          });
        }
      }
    }

    if (origins.length <= maxParticles) return origins;

    // Shuffle to keep an even random sample
    for (let i = origins.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [origins[i], origins[j]] = [origins[j], origins[i]];
    }
    return origins.slice(0, maxParticles);
  }

  /** Colors only depend on the options, so they aren't worked out per frame. */
  private updateColors() {
    this.colors = this.origins.map((origin) =>
      particleColor(origin, this.config)
    );
  }

  private updateGravityFactor() {
    this.gravityFactor = Math.max(0, 1 - this.config.gravity * this.speed);
  }

  private render(move: boolean) {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      const origin = this.origins[i];

      if (particle.isDead) continue;

      if (move) {
        updateParticle(
          particle,
          origin,
          this.config,
          this.mouse,
          this.vortex,
          this.speed,
          this.gravityFactor
        );
      }
      drawParticle(particle, this.colors[i], this.ctx, this.config);
    }
  }

  private renderIfPaused() {
    if (this.paused) this.render(false);
  }

  private animate = () => {
    this.render(true);
    this.animationId = requestAnimationFrame(this.animate);
  };

  public startAnimation() {
    if (this.destroyed) return;
    this.paused = false;
    this.cancelFrame();
    this.animate();
  }

  /** Stops the animation until `startAnimation()`, even if the image changes. */
  public stopAnimation() {
    this.paused = true;
    this.cancelFrame();
  }

  private cancelFrame() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public resetParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      const origin = this.origins[i];
      particle.x = origin.x + (Math.random() - 0.5) * 20;
      particle.y = origin.y + (Math.random() - 0.5) * 20;
      particle.vx = 0;
      particle.vy = 0;
      particle.isDead = false;
    }
  }

  public explodeParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      const angle = Math.random() * Math.PI * 2;
      const force = Math.random() * 5 + 2;
      particle.vx += Math.cos(angle) * force;
      particle.vy += Math.sin(angle) * force;
    }
  }

  public downloadImage(filename = 'particle-art.png') {
    if (!this.canvas) return;
    const link = document.createElement('a');
    link.download = filename;
    link.href = this.canvas.toDataURL('image/png');
    link.click();
  }

  public updateConfig(newOptions: Partial<ParticleCanvasOptions>) {
    if (this.destroyed || !this.canvas) return;

    const previous = this.config;
    this.config = applyOptions(previous, newOptions);
    this.updateGravityFactor();

    const resized = resizeCanvas(this.canvas, this.config, this.container);

    if (this.config.imageSrc !== previous.imageSrc) {
      this.loadImage();
    } else if (
      resized ||
      this.config.particleGap !== previous.particleGap ||
      this.config.maxParticles !== previous.maxParticles
    ) {
      this.initParticles();
    } else {
      this.updateColors();
      this.renderIfPaused();
    }
  }

  /** Recalculates sizes such as `100%` or `50vw`. Runs on window resize. */
  public resize() {
    this.updateConfig({});
  }

  public destroy() {
    this.destroyed = true;
    this.cancelFrame();
    this.img.onload = null;
    this.img.onerror = null;
    if (this.canvas) {
      removeEventListeners(this, this.canvas);
      this.canvas.remove();
      this.canvas = null;
      this.ctx = null;
    }
    this.particles = [];
    this.origins = [];
    this.colors = [];
  }

  public getParticleCount(): number {
    return this.particles.length;
  }

  public getParticles(): Particle[] {
    return this.particles;
  }

  public getConfig(): ResolvedParticleOptions {
    return { ...this.config };
  }
}

export function createParticleCanvas(
  containerElement: string | HTMLElement,
  options: ParticleCanvasOptions = {}
): ParticleCanvas {
  if (!containerElement) {
    throw new Error('Container element is required');
  }

  let element: HTMLElement | null;
  if (typeof containerElement === 'string') {
    element = document.querySelector(containerElement);
    if (!element) {
      throw new Error(`Element with selector "${containerElement}" not found`);
    }
  } else {
    element = containerElement;
  }

  return new ParticleCanvas(element, options);
}

declare global {
  interface Window {
    ParticleCanvas: {
      createParticleCanvas: typeof createParticleCanvas;
      ParticleCanvas: typeof ParticleCanvas;
      presets: typeof presets;
    };
  }
}

if (typeof window !== 'undefined') {
  window.ParticleCanvas = {
    createParticleCanvas,
    ParticleCanvas,
    presets,
  };
}
