import { createHash } from 'crypto';

export function hashIp(ip: string): string {
	const salt = process.env.IP_HASH_SALT || 'default-salt-change-in-production';
	return createHash('sha256')
		.update(ip + salt)
		.digest('hex');
}