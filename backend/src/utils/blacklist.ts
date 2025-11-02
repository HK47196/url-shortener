import { prisma } from '../lib/prisma';
import { extractDomain } from './validation';

export async function isBlacklisted(url: string): Promise<boolean> {
	const domain = extractDomain(url);
	if (!domain) return false;

	const blacklisted = await prisma.blacklistedDomain.findUnique({
		where: { domain },
	});

	return !!blacklisted;
}