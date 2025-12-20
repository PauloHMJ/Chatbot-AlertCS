import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/tests/**/*.test.ts'],
    testTimeout: 15000,
    hookTimeout: 15000,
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
    globalSetup: './src/tests/setup/globalSetup.ts',
    globalTeardown: './src/tests/setup/globalTeardown.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        'src/**/tests/**',
        'src/app.ts',
        'src/Application.ts',
        'src/config/**',
        'src/interfaces/**',
        'src/shared/types/**',
        'src/**/index.ts',
        'src/infrastructure/database/Client.ts',
        'src/container/**',
        'src/http/**',
        'src/bot/commands/PriceCommand.ts',
        'src/bot/registries/CommandRegistry.ts'
      ]
    }
  }
});
