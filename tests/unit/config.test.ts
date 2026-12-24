import { describe, expect, it } from 'vitest';
import { applyOptions, createConfig } from '../../src/config';
import { presets } from '../../src/presets';

const imageSrc = 'image.png';

describe('createConfig', () => {
  it('keeps defaults for options that are undefined', () => {
    const config = createConfig({
      imageSrc,
      particleGap: undefined,
      brightness: undefined,
    });
    expect(config.particleGap).toBe(4);
    expect(config.brightness).toBe(1);
  });

  it.each([0, -5])('raises a gap of %s to the minimum', (particleGap) => {
    expect(createConfig({ imageSrc, particleGap }).particleGap).toBe(1);
  });

  it('uses the default for a gap that is not a number', () => {
    expect(createConfig({ imageSrc, particleGap: NaN }).particleGap).toBe(4);
  });

  it('lets options override the preset', () => {
    const config = createConfig({ imageSrc, preset: 'galaxy', noise: 1 });
    expect(config).toMatchObject({ ...presets.galaxy, noise: 1 });
  });
});

describe('applyOptions', () => {
  it('applies the values of a new preset', () => {
    const config = applyOptions(createConfig({ imageSrc }), {
      preset: 'galaxy',
      mouseForce: 99,
    });
    expect(config).toMatchObject({
      ...presets.galaxy,
      mouseForce: 99,
      imageSrc,
    });
  });
});
