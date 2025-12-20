import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/tests/integration/**/*.test.ts'],
    testTimeout: 10000,
    hookTimeout: 10000,
    sequence: {
      shuffle: false
    },
    fileParallelism: false,
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true
      }
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/tests/**',
        'src/app.ts',
        'src/config/**'
      ]
    }
  }
});
