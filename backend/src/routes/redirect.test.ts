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
});