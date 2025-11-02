import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

export default defineConfig(({ mode }) => ({
	test: {
		globals: true,
		environment: 'node',
		fileParallelism: false,
		env: loadEnv('test', process.cwd(), ''),
		setupFiles: ['./test/setup.ts'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html'],
			exclude: [
				'node_modules/',
				'dist/',
				'prisma/',
				'**/*.test.ts',
				'vitest.config.ts',
				'test/setup.ts',
			],
		},
	},
}));