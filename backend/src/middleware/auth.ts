import { Request, Response, NextFunction } from 'express';

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.headers.authorization;

	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return res.status(401).json({ error: 'Authentication required' });
	}

	const token = authHeader.substring(7);
	const adminKey = process.env.ADMIN_API_KEY;

	if (!adminKey) {
		return res.status(500).json({ error: 'Server configuration error' });
	}

	if (token !== adminKey) {
		return res.status(403).json({ error: 'Invalid credentials' });
	}

	next();
}