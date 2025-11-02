import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { cleanDatabase, createBlacklistedDomain } from '../../test/helpers';

beforeAll(async () => {
	process.env.ADMIN_API_KEY = 'test-key';
});

beforeEach(async () => {
	await cleanDatabase();
});

describe('POST /api/shorten', () => {
	it('creates a short URL for valid URL', async () => {
		const response = await request(app)
			.post('/api/shorten')
			.send({ url: 'https://example.com' })
			.expect(201);

		expect(response.body).toHaveProperty('shortCode');
		expect(response.body).toHaveProperty('shortUrl');
		expect(response.body).toHaveProperty('originalUrl', 'https://example.com');
		expect(response.body.shortCode).toMatch(/^[0-9a-zA-Z]{6}$/);
	});

	it('returns 400 for missing URL', async () => {
		const response = await request(app)
			.post('/api/shorten')
			.send({})
			.expect(400);

		expect(response.body).toEqual({ error: 'URL is required' });
	});

	it('returns 400 for invalid URL format', async () => {
		const response = await request(app)
			.post('/api/shorten')
			.send({ url: 'not-a-valid-url' })
			.expect(400);

		expect(response.body).toEqual({ error: 'Invalid URL format' });
	});

	it('returns 403 for blacklisted domain', async () => {
		await createBlacklistedDomain('evil.com');

		const response = await request(app)
			.post('/api/shorten')
			.send({ url: 'https://evil.com/path' })
			.expect(403);

		expect(response.body).toEqual({ error: 'Domain is blacklisted' });
	});
});