import { defineConfig } from 'vitest/config';

const extensions: Record<string, string> = {
  es: 'es.js',
  umd: 'umd.js',
  cjs: 'cjs',
};

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      // Global used when the package is loaded with a <script> tag
      name: 'ParticleFX',
      formats: ['es', 'umd', 'cjs'],
      fileName: (format) => `particlefx.${extensions[format]}`,
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
