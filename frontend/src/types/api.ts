export interface UrlStats {
	shortCode: string;
	originalUrl: string;
	createdAt: string;
	revokedAt: string | null;
	clickCount: number;
}

export interface Click {
	clickedAt: string;
	userAgent: string | null;
	referer: string | null;
}

export interface DetailedStats {
	shortCode: string;
	originalUrl: string;
	createdAt: string;
	revokedAt: string | null;
	totalClicks: number;
	uniqueVisitors: number;
	clicks: Click[];
}

export interface BlacklistedDomain {
	id: string;
	domain: string;
	createdAt: string;
}

export interface ShortenResponse {
	shortCode: string;
	shortUrl: string;
	originalUrl: string;
}