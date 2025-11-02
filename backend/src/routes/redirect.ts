import express, { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { hashIp } from '../utils/ipHash.js';

const router = express.Router();

router.get('/:shortCode', async (req: Request, res: Response) => {
	const { shortCode } = req.params;

	const urlRecord = await prisma.url.findUnique({
		where: { shortCode },
	});

	if (!urlRecord) {
		return res.status(404).json({ error: 'Short URL not found' });
	}

	if (urlRecord.revokedAt) {
		return res.status(410).json({ error: 'This short URL has been revoked' });
	}

	const ip = req.ip || req.socket.remoteAddress || 'unknown';
	const hashedIp = hashIp(ip);
	const userAgent = req.get('user-agent') || null;
	const referer = req.get('referer') || null;

	await prisma.click.create({
		data: {
			urlId: urlRecord.id,
			hashedIp,
			userAgent,
			referer,
		},
	});

	return res.redirect(301, urlRecord.originalUrl);
});

export default router;