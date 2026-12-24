import { expect, test, type Page } from '@playwright/test';
import type { ParticleCanvasOptions } from '../../src/types';

// Runs against the built UMD file, the same one <script> users load.
const bundle = 'dist/particlefx.umd.js';

test.beforeEach(async ({ page }) => {
  await page.setContent(
    '<body style="margin:0"><div id="box" style="width:600px;height:200px"></div>'
  );
  await page.addScriptTag({ path: bundle });
  await page.evaluate(() => {
    const w = window as any;
    w.image = (color: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 20;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 20, 20);
      return canvas.toDataURL();
    };
    w.create = (options: any = {}) => {
      w.instance = w.ParticleCanvas.createParticleCanvas('#box', {
        width: 100,
        height: 100,
        noise: 0,
        ...options,
        imageSrc: options.imageSrc ?? w.image(options.color ?? '#f00'),
      });
    };
  });
});

type Options = ParticleCanvasOptions & { color?: string };

async function create(page: Page, options: Options = {}) {
  await page.evaluate((o) => (window as any).create(o), options);
}

async function createAndLoad(page: Page, options: Options = {}) {
  await create(page, options);
  await expect.poll(() => count(page)).toBeGreaterThan(0);
}

const count = (page: Page): Promise<number> =>
  page.evaluate(() => (window as any).instance.getParticleCount());

const size = (page: Page): Promise<number[]> =>
  page.evaluate(() => {
    const { canvas } = (window as any).instance;
    return [canvas.width, canvas.height];
  });

/** Average color of the opaque pixels. */
const color = (page: Page): Promise<number[]> =>
  page.evaluate(() => {
    const { canvas } = (window as any).instance;
    const { data } = canvas
      .getContext('2d')
      .getImageData(0, 0, canvas.width, canvas.height);
    const sum = [0, 0, 0];
    let pixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 250) continue;
      for (let c = 0; c < 3; c++) sum[c] += data[i + c];
      pixels++;
    }
    return sum.map((value) => Math.round(value / pixels));
  });

/** Largest distance of any particle from its place. */
const spread = (page: Page): Promise<number> =>
  page.evaluate(() =>
    Math.max(
      ...(window as any).instance
        .getParticles()
        .map((p: any) => Math.hypot(p.x - p.targetX, p.y - p.targetY))
    )
  );

const framesRequested = (page: Page): Promise<number> =>
  page.evaluate(async () => {
    const original = window.requestAnimationFrame;
    let requested = 0;
    window.requestAnimationFrame = (callback) => {
      requested++;
      return original(callback);
    };
    await new Promise((resolve) => setTimeout(resolve, 200));
    window.requestAnimationFrame = original;
    return requested;
  });

test('draws the image colors', async ({ page }) => {
  await createAndLoad(page, { color: '#f00' });
  await expect.poll(() => color(page)).toEqual([255, 0, 0]);
});

test('keeps white images white', async ({ page }) => {
  await createAndLoad(page, { color: '#fff' });
  await expect.poll(() => color(page)).toEqual([255, 255, 255]);
});

test('applies brightness', async ({ page }) => {
  await createAndLoad(page, { color: 'rgb(200,0,0)', brightness: 0.5 });
  await expect.poll(() => color(page)).toEqual([100, 0, 0]);
});

test('updates colors when the filter changes', async ({ page }) => {
  await createAndLoad(page, { color: '#fff' });
  await page.evaluate(() =>
    (window as any).instance.updateConfig({ filter: 'invert' })
  );
  await expect.poll(() => color(page)).toEqual([0, 0, 0]);
});

test('samples the right pixels with a fractional gap', async ({ page }) => {
  await createAndLoad(page, { color: '#0f0', particleGap: 4.5 });
  await expect.poll(() => color(page)).toEqual([0, 255, 0]);
});

test('stops for good when destroyed before the image loads', async ({
  page,
}) => {
  await page.route('http://images.test/slow.png', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9"/></svg>',
    });
  });
  await create(page, { imageSrc: 'http://images.test/slow.png' });
  await page.evaluate(() => (window as any).instance.destroy());
  await page.waitForTimeout(600);
  expect(await framesRequested(page)).toBe(0);
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('follows the container size on window resize', async ({ page }) => {
  await createAndLoad(page, { width: '100%', height: '100%' });
  expect(await size(page)).toEqual([600, 200]);

  await page.locator('#box').evaluate((box) => (box.style.width = '300px'));
  await page.setViewportSize({ width: 700, height: 600 });
  await expect.poll(() => size(page)).toEqual([300, 200]);
});

test('follows the window size', async ({ page }) => {
  await createAndLoad(page, { width: '50vw', height: '25vh' });
  expect(await size(page)).toEqual([500, 200]);
  await page.setViewportSize({ width: 700, height: 600 });
  await expect.poll(() => size(page)).toEqual([350, 150]);
});

for (const [width, expected] of [
  ['33.5vw', 335],
  ['20rem', 320],
  ['auto', 400],
] as const) {
  test(`draws with a width of ${width}`, async ({ page }) => {
    await createAndLoad(page, { width });
    expect(await size(page)).toEqual([expected, 100]);
  });
}

test('draws with a gap of 0', async ({ page }) => {
  await createAndLoad(page, { particleGap: 0 });
  expect(await count(page)).toBe(10000);
});

test('switches preset', async ({ page }) => {
  await createAndLoad(page);
  const before = await count(page);
  await page.evaluate(() =>
    (window as any).instance.updateConfig({ preset: 'galaxy' })
  );
  expect(await count(page)).toBeGreaterThan(before);
});

test('keeps particles in place when nothing about them changes', async ({
  page,
}) => {
  await createAndLoad(page);
  await expect.poll(() => spread(page)).toBeLessThan(1);
  const after = await page.evaluate(() => {
    const { instance } = window as any;
    instance.updateConfig({ ...instance.getConfig(), filter: 'sepia' });
    return Math.max(
      ...instance
        .getParticles()
        .map((p: any) => Math.hypot(p.x - p.targetX, p.y - p.targetY))
    );
  });
  expect(after).toBeLessThan(1);
});

test('stays paused, but up to date, when the image changes', async ({
  page,
}) => {
  await createAndLoad(page);
  await page.evaluate(() => {
    const w = window as any;
    w.instance.stopAnimation();
    w.instance.updateConfig({ imageSrc: w.image('#00f') });
  });
  await expect.poll(() => color(page)).toEqual([0, 0, 255]);
  expect(await framesRequested(page)).toBe(0);

  await page.evaluate(() => (window as any).instance.startAnimation());
  expect(await framesRequested(page)).toBeGreaterThan(0);
});

test('falls back to the default image', async ({ page }) => {
  await createAndLoad(page, { imageSrc: 'data:image/png;base64,broken' });
});

test('exposes the documented script tag global', async ({ page }) => {
  expect(
    await page.evaluate(() => Object.keys((window as any).ParticleFX).sort())
  ).toEqual(['ParticleCanvas', 'createParticleCanvas', 'presets']);
});
