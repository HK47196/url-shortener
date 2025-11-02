import { describe, it, expect } from 'vitest';
import { isValidUrl, extractDomain } from './validation';

describe('isValidUrl', () => {
	it('accepts valid http URLs', () => {
		expect(isValidUrl('http://example.com')).toBe(true);
		expect(isValidUrl('http://example.com/path')).toBe(true);
	});

	it('accepts valid https URLs', () => {
		expect(isValidUrl('https://example.com')).toBe(true);
		expect(isValidUrl('https://example.com/path?query=1')).toBe(true);
	});

	it('rejects invalid URLs', () => {
		expect(isValidUrl('not-a-url')).toBe(false);
		expect(isValidUrl('ftp://example.com')).toBe(false);
		expect(isValidUrl('javascript:alert(1)')).toBe(false);
		expect(isValidUrl('')).toBe(false);
	});
});

describe('extractDomain', () => {
	it('extracts domain from URL', () => {
		expect(extractDomain('https://example.com')).toBe('example.com');
		expect(extractDomain('https://example.com/path')).toBe('example.com');
		expect(extractDomain('https://sub.example.com')).toBe('sub.example.com');
	});

	it('returns lowercase domain', () => {
		expect(extractDomain('https://EXAMPLE.COM')).toBe('example.com');
		expect(extractDomain('https://Example.COM/Path')).toBe('example.com');
	});

	it('returns empty string for invalid URLs', () => {
		expect(extractDomain('not-a-url')).toBe('');
		expect(extractDomain('')).toBe('');
	});
});