import express, { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAdmin } from '../middleware/auth';

const router = express.Router();

router.use(requireAdmin);

router.get('/urls', async (req: Request, res: Response) => {
	const urls = await prisma.url.findMany({
		include: {
			_count: {
				select: { clicks: true },
			},
		},
		orderBy: { createdAt: 'desc' },
	});

	return res.json({
		urls: urls.map(url => ({
			shortCode: url.shortCode,
			originalUrl: url.originalUrl,
			createdAt: url.createdAt,
			revokedAt: url.revokedAt,
			clickCount: url._count.clicks,
		})),
	});
});

router.get('/stats/:shortCode', async (req: Request, res: Response) => {
	const { shortCode } = req.params;

	const url = await prisma.url.findUnique({
		where: { shortCode },
		include: {
			clicks: {
				orderBy: { clickedAt: 'desc' },
			},
		},
	});

	if (!url) {
		return res.status(404).json({ error: 'Short URL not found' });
	}

	const uniqueVisitors = new Set(url.clicks.map(c => c.hashedIp)).size;

	return res.json({
		shortCode: url.shortCode,
		originalUrl: url.originalUrl,
		createdAt: url.createdAt,
		revokedAt: url.revokedAt,
		totalClicks: url.clicks.length,
		uniqueVisitors,
		clicks: url.clicks.map(c => ({
			clickedAt: c.clickedAt,
			userAgent: c.userAgent,
			referer: c.referer,
		})),
	});
});

router.delete('/urls/:shortCode', async (req: Request, res: Response) => {
	const { shortCode } = req.params;

	try {
		const url = await prisma.url.update({
			where: { shortCode },
			data: { revokedAt: new Date() },
		});

		return res.json({
			message: 'URL revoked successfully',
			shortCode: url.shortCode,
		});
	} catch (error) {
		return res.status(404).json({ error: 'Short URL not found' });
	}
});

router.get('/blacklist', async (req: Request, res: Response) => {
	const domains = await prisma.blacklistedDomain.findMany({
		orderBy: { createdAt: 'desc' },
	});

	return res.json({ domains });
});

router.post('/blacklist', async (req: Request, res: Response) => {
	const { domain } = req.body;

	if (!domain || typeof domain !== 'string') {
		return res.status(400).json({ error: 'Domain is required' });
	}

	const normalizedDomain = domain.toLowerCase().trim();

	try {
		const blacklisted = await prisma.blacklistedDomain.create({
			data: { domain: normalizedDomain },
		});

		return res.status(201).json({ domain: blacklisted });
	} catch (error) {
		return res.status(409).json({ error: 'Domain already blacklisted' });
	}
});

router.delete('/blacklist/:domain', async (req: Request, res: Response) => {
	const { domain } = req.params;

	try {
		await prisma.blacklistedDomain.delete({
			where: { domain: domain.toLowerCase() },
		});

		return res.json({ message: 'Domain removed from blacklist' });
	} catch (error) {
		return res.status(404).json({ error: 'Domain not found in blacklist' });
	}
});

export default router;