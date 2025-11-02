import type { UrlStats, DetailedStats, BlacklistedDomain, ShortenResponse } from '../types/api';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export class ApiClient {
	private apiKey: string;

	constructor(apiKey: string) {
		this.apiKey = apiKey;
	}

	private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
		const response = await fetch(`${API_BASE}${path}`, {
			...options,
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${this.apiKey}`,
				...options.headers,
			},
		});

		if (!response.ok) {
			const error = await response.json().catch(() => ({ error: 'Request failed' }));
			throw new Error(error.error || `Request failed with status ${response.status}`);
		}

		return response.json();
	}

	async getUrls(): Promise<{ urls: UrlStats[] }> {
		return this.request('/api/admin/urls');
	}

	async getStats(shortCode: string): Promise<DetailedStats> {
		return this.request(`/api/admin/stats/${shortCode}`);
	}

	async revokeUrl(shortCode: string): Promise<{ message: string; shortCode: string }> {
		return this.request(`/api/admin/urls/${shortCode}`, {
			method: 'DELETE',
		});
	}

	async getBlacklist(): Promise<{ domains: BlacklistedDomain[] }> {
		return this.request('/api/admin/blacklist');
	}

	async addToBlacklist(domain: string): Promise<{ domain: BlacklistedDomain }> {
		return this.request('/api/admin/blacklist', {
			method: 'POST',
			body: JSON.stringify({ domain }),
		});
	}

	async removeFromBlacklist(domain: string): Promise<{ message: string }> {
		return this.request(`/api/admin/blacklist/${domain}`, {
			method: 'DELETE',
		});
	}
}

export async function shortenUrl(url: string): Promise<ShortenResponse> {
	const response = await fetch(`${API_BASE}/api/shorten`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ url }),
	});

	if (!response.ok) {
		const error = await response.json().catch(() => ({ error: 'Request failed' }));
		throw new Error(error.error || 'Failed to shorten URL');
	}

	return response.json();
}