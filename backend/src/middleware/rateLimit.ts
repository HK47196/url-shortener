import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
	windowMs: 60 * 1000,
	max: 10,
	message: { error: 'Too many requests, please try again later' },
	standardHeaders: true,
	legacyHeaders: false,
});

export const adminLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 5,
	message: { error: 'Too many authentication attempts' },
	standardHeaders: true,
	legacyHeaders: false,
	skipSuccessfulRequests: true,
});