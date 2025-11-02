import { describe, it, expect } from 'vitest';
import { generateShortCode } from './shortCode';

describe('generateShortCode', () => {
	it('generates a short code of default length 6', () => {
		const code = generateShortCode();
		expect(code).toHaveLength(6);
	});

	it('generates a short code of specified length', () => {
		const code = generateShortCode(8);
		expect(code).toHaveLength(8);
	});

	it('only contains valid characters', () => {
		const code = generateShortCode();
		expect(code).toMatch(/^[0-9a-zA-Z]+$/);
	});

	it('generates unique codes', () => {
		const codes = new Set();
		for (let i = 0; i < 1000; i++) {
			codes.add(generateShortCode());
		}
		expect(codes.size).toBeGreaterThan(990);
	});
});