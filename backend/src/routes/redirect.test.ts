import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { cleanDatabase, createTestUrl } from '../../test/helpers';
import { prisma } from '../lib/prisma';

beforeEach(async () => {
	await cleanDatabase();
});

describe('GET /:shortCode', () => {
	it('redirects to original URL', async () => {
		await createTestUrl('abc123', 'https://example.com');

		const response = await request(app)
			.get('/abc123')
			.expect(301);

		expect(response.headers.location).toBe('https://example.com');
	});

	it('returns 404 for non-existent short code', async () => {
		const response = await request(app)
			.get('/notfound')
			.expect(404);

		expect(response.body).toEqual({ error: 'Short URL not found' });
	});

	it('returns 410 for revoked URL', async () => {
		const url = await createTestUrl('revoked', 'https://example.com');
		await prisma.url.update({
			where: { id: url.id },
			data: { revokedAt: new Date() },
		});

		const response = await request(app)
			.get('/revoked')
			.expect(410);

		expect(response.body).toEqual({ error: 'This short URL has been revoked' });
	});

	it('tracks click with user agent and referer', async () => {
		const url = await createTestUrl('track123', 'https://example.com');

		await request(app)
			.get('/track123')
			.set('User-Agent', 'Test Browser')
			.set('Referer', 'https://test-referer.com')
			.expect(301);

		const clicks = await prisma.click.findMany({
			where: { urlId: url.id },
		});

		expect(clicks).toHaveLength(1);
		expect(clicks[0].userAgent).toBe('Test Browser');
		expect(clicks[0].referer).toBe('https://test-referer.com');
		expect(clicks[0].hashedIp).toMatch(/^[0-9a-f]{64}$/);
	});

	it('tracks multiple clicks from different user agents', async () => {
		const url = await createTestUrl('multi123', 'https://example.com');

		await request(app)
			.get('/multi123')
			.set('User-Agent', 'Browser 1')
			.expect(301);

		await request(app)
			.get('/multi123')
			.set('User-Agent', 'Browser 2')
			.expect(301);

		const clicks = await prisma.click.findMany({
			where: { urlId: url.id },
			orderBy: { clickedAt: 'asc' },
		});

		expect(clicks).toHaveLength(2);
		expect(clicks[0].userAgent).toBe('Browser 1');
		expect(clicks[1].userAgent).toBe('Browser 2');
	});
});