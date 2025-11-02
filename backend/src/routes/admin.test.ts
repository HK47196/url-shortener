import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../app';
import { cleanDatabase, createTestUrl, createBlacklistedDomain, TEST_API_KEY } from '../../test/helpers';

const authHeader = `Bearer ${TEST_API_KEY}`;

beforeAll(() => {
	process.env.ADMIN_API_KEY = TEST_API_KEY;
});

beforeEach(async () => {
	await cleanDatabase();
});

describe.sequential('Admin Authentication', () => {
	it('requires authentication', async () => {
		await request(app)
			.get('/api/admin/urls')
			.expect(401);
	});

	it('rejects invalid API key', async () => {
		await request(app)
			.get('/api/admin/urls')
			.set('Authorization', 'Bearer wrong-key')
			.expect(403);
	});
});

describe.sequential('GET /api/admin/urls', () => {
	it('returns all URLs with stats', async () => {
		await createTestUrl('abc123', 'https://example.com');
		await createTestUrl('def456', 'https://test.com');

		const response = await request(app)
			.get('/api/admin/urls')
			.set('Authorization', authHeader)
			.expect(200);

		expect(response.body.urls).toHaveLength(2);
		expect(response.body.urls[0]).toHaveProperty('shortCode');
		expect(response.body.urls[0]).toHaveProperty('originalUrl');
		expect(response.body.urls[0]).toHaveProperty('clickCount');
	});
});

describe.sequential('DELETE /api/admin/urls/:shortCode', () => {
	it('revokes a URL', async () => {
		await createTestUrl('abc123', 'https://example.com');

		const response = await request(app)
			.delete('/api/admin/urls/abc123')
			.set('Authorization', authHeader)
			.expect(200);

		expect(response.body).toEqual({
			message: 'URL revoked successfully',
			shortCode: 'abc123',
		});
	});

	it('returns 404 for non-existent URL', async () => {
		await request(app)
			.delete('/api/admin/urls/notfound')
			.set('Authorization', authHeader)
			.expect(404);
	});
});

describe.sequential('Blacklist Management', () => {
	it('lists blacklisted domains', async () => {
		await createBlacklistedDomain('evil.com');
		await createBlacklistedDomain('spam.com');

		const response = await request(app)
			.get('/api/admin/blacklist')
			.set('Authorization', authHeader)
			.expect(200);

		expect(response.body.domains).toHaveLength(2);
		expect(response.body.domains[0]).toHaveProperty('domain');
	});

	it('adds domain to blacklist', async () => {
		const response = await request(app)
			.post('/api/admin/blacklist')
			.set('Authorization', authHeader)
			.send({ domain: 'evil.com' })
			.expect(201);

		expect(response.body.domain).toHaveProperty('domain', 'evil.com');
	});

	it('removes domain from blacklist', async () => {
		await createBlacklistedDomain('evil.com');

		await request(app)
			.delete('/api/admin/blacklist/evil.com')
			.set('Authorization', authHeader)
			.expect(200);
	});
});