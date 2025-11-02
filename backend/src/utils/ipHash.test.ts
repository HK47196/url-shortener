import { describe, it, expect } from 'vitest';
import { hashIp } from './ipHash';

describe('hashIp', () => {
	it('hashes IP address consistently', () => {
		const ip = '192.168.1.1';
		const hash1 = hashIp(ip);
		const hash2 = hashIp(ip);

		expect(hash1).toBe(hash2);
		expect(hash1).toHaveLength(64);
	});

	it('produces different hashes for different IPs', () => {
		const ip1 = '192.168.1.1';
		const ip2 = '192.168.1.2';

		const hash1 = hashIp(ip1);
		const hash2 = hashIp(ip2);

		expect(hash1).not.toBe(hash2);
	});

	it('returns a hex string', () => {
		const ip = '10.0.0.1';
		const hash = hashIp(ip);

		expect(hash).toMatch(/^[0-9a-f]{64}$/);
	});
});