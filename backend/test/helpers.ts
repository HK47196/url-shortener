import { prisma } from '../src/lib/prisma';

export async function cleanDatabase() {
	await prisma.click.deleteMany();
	await prisma.url.deleteMany();
	await prisma.blacklistedDomain.deleteMany();
}

export async function createTestUrl(shortCode: string, originalUrl: string) {
	return prisma.url.create({
		data: { shortCode, originalUrl },
	});
}

export async function createBlacklistedDomain(domain: string) {
	return prisma.blacklistedDomain.create({
		data: { domain },
	});
}

export const TEST_API_KEY = 'test-api-key-for-testing';