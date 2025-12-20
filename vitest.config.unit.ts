import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/tests/**',
        'src/app.ts',
        'src/config/**',
        'src/**/index.ts',
        'src/Application.ts',
        'src/container/**',
        'src/http/**',
        'src/infrastructure/database/**',
        'src/infrastructure/index.ts',
        'src/repositories/**',
        'src/interfaces/**',
        'src/shared/types/**',
        'src/bot/commands/PriceCommand.ts',
        'src/bot/registries/CommandRegistry.ts'
      ]
    }
  }
});
