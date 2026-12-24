import { describe, expect, it } from 'vitest';
import { createConfig } from '../../src/config';
import { applyFilter, updateParticle } from '../../src/particle';

describe('applyFilter', () => {
  it('leaves colors unchanged by default', () => {
    expect(applyFilter([255, 255, 255, 255], 'none', 0, 1)).toEqual([
      255, 255, 255, 255,
    ]);
  });

  it('applies brightness and caps it at white', () => {
    expect(applyFilter([200, 50, 0, 255], 'none', 0, 2)).toEqual([
      255, 100, 0, 255,
    ]);
  });

  it('rotates hue', () => {
    expect(applyFilter([255, 0, 0, 255], 'none', 120, 1)).toEqual([
      0, 255, 0, 255,
    ]);
  });
});

describe('vortex mode', () => {
  const step = (active: boolean) => {
    const config = createConfig({
      imageSrc: 'image.png',
      vortexMode: true,
      noise: 0,
    });
    const particle = {
      x: 10,
      y: 10,
      vx: 0,
      vy: 0,
      targetX: 10,
      targetY: 10,
      isDead: false,
    };
    updateParticle(
      particle,
      { x: 10, y: 10, color: [0, 0, 0, 255] },
      config,
      { x: 0, y: 0, active: true },
      { x: 0, y: 0, active },
      0.9,
      0.9
    );
    return particle;
  };

  it('does nothing until a click creates the vortex', () => {
    expect(step(false)).toMatchObject({ x: 10, y: 10 });
    expect(step(true).x).not.toBe(10);
  });
});
