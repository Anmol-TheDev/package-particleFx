# particlefx

A lightweight, framework-agnostic JavaScript/TypeScript library that renders interactive particle-based image hover effects using `<canvas>`. Customize particle behavior with extensive options for physics, visual effects, and user interaction. Easily integrate into React, Vue, or plain HTML projects by passing a DOM container element.

---

## What's New in 2.1.0

- The package is now called `particlefx` (it was `package-particlefx`). Install the new name and change your import to match.
- New `brightness` and `maxParticles` options, and `star`, `hexagon`, `diamond` or custom particle shapes.
- Sizes in `%`, `vw`, `vh` and `rem` now follow the window, and `%` heights use the container's height.
- `updateConfig()` applies presets, and no longer scatters particles unless it has to.
- TypeScript types are exported, and `require()` works.

See the [changelog](CHANGELOG.md) for the full list.

---

## Features

- **Image-to-Particles**: Convert any image into animated particles
- **Dynamic Interactions**: Particles respond to mouse hover, clicks, and vortex mode
- **Visual Customization**: Filters (grayscale, sepia, invert), hue rotation, shapes
- **Framework Agnostic**: Works with React, Vue, Angular, or vanilla JS
- **Highly Configurable**: Tune physics, appearance, and behavior
- **Responsive**: Adapts to container size
- **Image Download**: Export canvas as PNG
- **TypeScript Support**: Full types included
- **Lightweight**: Zero dependencies, pure JS/TS

---

## Installation

```bash
npm install particlefx
```

Or load it with a script tag, which adds a `ParticleFX` global:

```html
<script src="https://unpkg.com/particlefx@2/dist/particlefx.umd.js"></script>
<script>
  ParticleFX.createParticleCanvas('#my-container', { preset: 'fireworks' });
</script>
```

---

## Quick Start

### Vanilla JavaScript

```javascript
import { createParticleCanvas } from 'particlefx';

const container = document.getElementById('my-container');
const particleCanvas = createParticleCanvas(container, {
  preset: 'fireworks',
  width: '100vw',
  height: '100vh',
});

particleCanvas.explodeParticles();
particleCanvas.resetParticles();
particleCanvas.downloadImage('my-particle-art.png');
```

### React

```jsx
import React, { useRef, useEffect, useState } from 'react';
import { createParticleCanvas } from 'particlefx';

function ParticleComponent() {
  const containerRef = useRef(null);
  const particleCanvasRef = useRef(null);
  const [config, setConfig] = useState({
    preset: 'galaxy',
    width: '100%',
    height: '400px',
  });

  useEffect(() => {
    if (containerRef.current) {
      particleCanvasRef.current = createParticleCanvas(
        containerRef.current,
        config
      );
    }

    return () => {
      particleCanvasRef.current?.destroy();
    };
  }, [config]);

  return (
    <div>
      <div ref={containerRef} style={{ width: '100%', height: '400px' }} />
      <button onClick={() => particleCanvasRef.current?.explodeParticles()}>
        Explode
      </button>
      <button onClick={() => particleCanvasRef.current?.resetParticles()}>
        Reset
      </button>
      <button onClick={() => particleCanvasRef.current?.downloadImage()}>
        Download
      </button>
      <button
        onClick={() => setConfig((prev) => ({ ...prev, preset: 'snow' }))}
      >
        Change to Snow
      </button>
    </div>
  );
}

export default ParticleComponent;
```

---

## Configuration Options

| Option          | Type                                                                               | Default           | Description                                                                               |
| --------------- | ---------------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------- |
| `preset`        | 'fireworks' \| 'snow' \| 'galaxy' \| 'rain'                                        | `undefined`       | Applies a set of options. Options passed alongside it win.                                |
| `imageSrc`      | string                                                                             | Built-in gradient | Path or data URL of the image to convert.                                                 |
| `width`         | number \| string                                                                   | 400               | Canvas width in pixels, or a string using `px`, `%`, `vw`, `vh` or `rem`.                 |
| `height`        | number \| string                                                                   | 400               | Canvas height. Takes the same values as `width`; `%` needs a container with a height.     |
| `particleGap`   | number                                                                             | 4                 | Spacing between particles, at least 1 (lower = more particles).                           |
| `maxParticles`  | number                                                                             | 30000             | Upper limit on the number of particles.                                                   |
| `mouseForce`    | number                                                                             | 30                | Strength of mouse repulsion effect.                                                       |
| `gravity`       | number                                                                             | 0.08              | Damping. Higher values make particles heavier, so they return to their place more slowly. |
| `noise`         | number                                                                             | 10                | Random movement applied to particles.                                                     |
| `clickStrength` | number                                                                             | 100               | Force applied when clicking on canvas.                                                    |
| `hueRotation`   | number                                                                             | 0                 | Rotates the hue of particle colors (0-360 degrees).                                       |
| `brightness`    | number                                                                             | 1                 | Multiplies particle colors. Below 1 is darker, above 1 is lighter.                        |
| `filter`        | 'none' \| 'grayscale' \| 'sepia' \| 'invert'                                       | 'none'            | Applies a color filter to particles.                                                      |
| `particleShape` | 'square' \| 'circle' \| 'triangle' \| 'hexagon' \| 'star' \| 'diamond' \| function | 'square'          | Shape of individual particles, or a function `(ctx, x, y, size)` that draws one.          |
| `vortexMode`    | boolean                                                                            | false             | If true, clicks create a vortex effect instead of a ripple.                               |

---

## API Reference

### createParticleCanvas(container, options)

Creates a new particle canvas instance.

**Returns:** ParticleCanvas instance

### ParticleCanvas Methods

- `resetParticles()`
- `explodeParticles()`
- `updateConfig(newOptions)`
- `downloadImage(filename?: string)`
- `destroy()`
- `resize()`: recalculates sizes such as `100%`. Runs on window resize, so call it only when the container changes size on its own.
- `getParticleCount()`
- `getConfig()`
- `stopAnimation()` / `startAnimation()`: a stopped canvas stays stopped when its options or image change

### TypeScript

```ts
import { createParticleCanvas, type ParticleCanvasOptions } from 'particlefx';

const options: ParticleCanvasOptions = { particleShape: 'star' };
```

---

## Performance Tips

- Use higher `particleGap` (4-8) for better performance.
- Smaller images = faster loading.
- Avoid full-screen canvas on mobile for performance.

---

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

---

## License

MIT © Anmol Singh

---

## Contributing

Contributions are welcome! Here’s how you can get started:

1.  **Fork the repository** and clone it to your local machine.
2.  **Create a new branch** for your changes:
    ```bash
    git checkout -b my-feature-branch
    ```
3.  **Link the package** to a local project for testing:
    - In this project's directory, run `npm link`.
    - In your other project's directory, run `npm link particlefx`.
4.  **Make your changes** and commit them with a clear message.
5.  **Run the checks** with `npm run lint` and `npm test`. The browser tests use Edge on Windows and Chrome elsewhere.
6.  **Push your branch** and open a Pull Request.

Please feel free to submit a Pull Request!
