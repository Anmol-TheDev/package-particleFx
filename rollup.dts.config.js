import { dts } from 'rollup-plugin-dts';

// Bundles the types into one file each for `import` and `require` users
export default {
  input: 'src/index.ts',
  output: [
    { file: 'dist/index.d.ts', format: 'es' },
    { file: 'dist/index.d.cts', format: 'cjs' },
  ],
  plugins: [dts()],
};
