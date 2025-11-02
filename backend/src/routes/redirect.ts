import express, { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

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

	return res.redirect(301, urlRecord.originalUrl);
});

export default router;