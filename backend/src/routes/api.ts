import express, { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { generateShortCode } from '../utils/shortCode';
import { isValidUrl } from '../utils/validation';
import { isBlacklisted } from '../utils/blacklist';
import { Prisma } from '@prisma/client';

const router = express.Router();

router.post('/shorten', async (req: Request, res: Response) => {
	const { url } = req.body;

	if (!url || typeof url !== 'string') {
		return res.status(400).json({ error: 'URL is required' });
	}

	if (!isValidUrl(url)) {
		return res.status(400).json({ error: 'Invalid URL format' });
	}

	if (await isBlacklisted(url)) {
		return res.status(403).json({ error: 'Domain is blacklisted' });
	}

	const maxRetries = 5;
	for (let i = 0; i < maxRetries; i++) {
		const shortCode = generateShortCode();
		try {
			const urlRecord = await prisma.url.create({
				data: {
					shortCode,
					originalUrl: url,
				},
			});

			return res.status(201).json({
				shortCode: urlRecord.shortCode,
				shortUrl: `${req.protocol}://${req.get('host')}/${urlRecord.shortCode}`,
				originalUrl: urlRecord.originalUrl,
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
				continue;
			}
			throw error;
		}
	}

	return res.status(500).json({ error: 'Failed to generate unique short code' });
});

export default router;