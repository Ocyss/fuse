import { defineConfig } from '@rslib/core';

export default defineConfig({
  lib: [
    {
      format: 'esm',
      dts: true,
      bundle: true,
      autoExternal: true,
      output: {
        minify: false,
        externals: ["react", /@tanstack\/*/, /jridgewell\/*/, /@babel\/*/, /vite/]
      }
    },
  ],
});

