import { randomBytes } from 'crypto';

const CHARSET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateShortCode(length: number = 6): string {
	const bytes = randomBytes(length);
	let result = '';
	for (let i = 0; i < length; i++) {
		result += CHARSET[bytes[i] % CHARSET.length];
	}
	return result;
}