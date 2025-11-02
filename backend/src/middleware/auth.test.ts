import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { requireAdmin } from './auth';

describe('requireAdmin', () => {
	let req: Partial<Request>;
	let res: Partial<Response>;
	let next: NextFunction;

	beforeEach(() => {
		req = {
			headers: {},
		};
		res = {
			status: vi.fn().mockReturnThis(),
			json: vi.fn().mockReturnThis(),
		};
		next = vi.fn();
		process.env.ADMIN_API_KEY = 'test-api-key';
	});

	it('returns 401 when no authorization header', () => {
		requireAdmin(req as Request, res as Response, next);

		expect(res.status).toHaveBeenCalledWith(401);
		expect(res.json).toHaveBeenCalledWith({ error: 'Authentication required' });
		expect(next).not.toHaveBeenCalled();
	});

	it('returns 401 when authorization header does not start with Bearer', () => {
		req.headers!.authorization = 'Basic something';

		requireAdmin(req as Request, res as Response, next);

		expect(res.status).toHaveBeenCalledWith(401);
		expect(next).not.toHaveBeenCalled();
	});

	it('returns 403 when token does not match', () => {
		req.headers!.authorization = 'Bearer wrong-key';

		requireAdmin(req as Request, res as Response, next);

		expect(res.status).toHaveBeenCalledWith(403);
		expect(res.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
		expect(next).not.toHaveBeenCalled();
	});

	it('calls next when token matches', () => {
		req.headers!.authorization = 'Bearer test-api-key';

		requireAdmin(req as Request, res as Response, next);

		expect(next).toHaveBeenCalled();
		expect(res.status).not.toHaveBeenCalled();
	});

	it('returns 500 when ADMIN_API_KEY is not set', () => {
		delete process.env.ADMIN_API_KEY;
		req.headers!.authorization = 'Bearer test-api-key';

		requireAdmin(req as Request, res as Response, next);

		expect(res.status).toHaveBeenCalledWith(500);
		expect(res.json).toHaveBeenCalledWith({ error: 'Server configuration error' });
		expect(next).not.toHaveBeenCalled();
	});
});