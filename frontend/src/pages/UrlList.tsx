import {useState, useEffect} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../api/AuthContext';
import type {UrlStats} from '../types/api';
import './styles/UrlList.css';

export function UrlList() {
	const {client} = useAuth();
	const [urls, setUrls] = useState<UrlStats[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		loadUrls();
	}, []);

	const loadUrls = async () => {
		if (!client) return;

		try {
			setLoading(true);
			setError('');
			const data = await client.getUrls();
			setUrls(data.urls);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to load URLs');
		} finally {
			setLoading(false);
		}
	};

	const handleRevoke = async (shortCode: string) => {
		if (!client) return;
		if (!confirm(`Are you sure you want to revoke ${shortCode}?`)) return;

		try {
			await client.revokeUrl(shortCode);
			await loadUrls();
		} catch (err) {
			alert(err instanceof Error ? err.message : 'Failed to revoke URL');
		}
	};

	if (loading) return <div className="url-list-loading">Loading...</div>;
	if (error) return <div className="url-list-error">{error}</div>;

	return (
		<div className="url-list">
			<h1>Shortened URLs</h1>

			{urls.length === 0 ? (
				<p className="url-list-empty">No URLs found.</p>
			) : (
				<table className="url-table">
					<thead>
					<tr>
						<th>Short Code</th>
						<th>Original URL</th>
						<th>Clicks</th>
						<th>Created</th>
						<th>Status</th>
						<th>Actions</th>
					</tr>
					</thead>
					<tbody>
					{urls.map((url) => (
						<tr key={url.shortCode}>
							<td>
								<Link to={`/urls/${url.shortCode}`} className="url-short-code">
									{url.shortCode}
								</Link>
							</td>
							<td className="url-original">
								{url.originalUrl}
							</td>
							<td>{url.clickCount}</td>
							<td>{new Date(url.createdAt).toLocaleDateString()}</td>
							<td>
								{url.revokedAt ? (
									<span className="url-status-revoked">Revoked</span>
								) : (
									<span className="url-status-active">Active</span>
								)}
							</td>
							<td>
								{!url.revokedAt && (
									<button
										onClick={() => handleRevoke(url.shortCode)}
										className="url-revoke-button"
									>
										Revoke
									</button>
								)}
							</td>
						</tr>
					))}
					</tbody>
				</table>
			)}
		</div>
	);
}