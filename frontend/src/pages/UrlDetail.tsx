import {useState, useEffect} from 'react';
import {useParams, Link} from 'react-router-dom';
import {LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer} from 'recharts';
import {useAuth} from '../api/AuthContext';
import type {DetailedStats} from '../types/api';
import './styles/UrlDetail.css';

export function UrlDetail() {
	const {shortCode} = useParams<{ shortCode: string }>();
	const {client} = useAuth();
	const [stats, setStats] = useState<DetailedStats | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		loadStats();
	}, [shortCode]);

	const loadStats = async () => {
		if (!client || !shortCode) return;

		try {
			setLoading(true);
			setError('');
			const data = await client.getStats(shortCode);
			setStats(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to load stats');
		} finally {
			setLoading(false);
		}
	};

	if (loading) return <div className="url-detail-loading">Loading...</div>;
	if (error) return <div className="url-detail-error">{error}</div>;
	if (!stats) return <div className="url-detail-empty">No data found</div>;

	const clicksByDay = stats.clicks.reduce((acc, click) => {
		const date = new Date(click.clickedAt).toLocaleDateString();
		acc[date] = (acc[date] || 0) + 1;
		return acc;
	}, {} as Record<string, number>);

	const chartData = Object.entries(clicksByDay)
		.map(([date, count]) => ({date, clicks: count}))
		.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

	const topReferers = stats.clicks
		.filter(c => c.referer)
		.reduce((acc, click) => {
			const ref = click.referer || 'Direct';
			acc[ref] = (acc[ref] || 0) + 1;
			return acc;
		}, {} as Record<string, number>);

	const sortedReferers = Object.entries(topReferers)
		.sort(([, a], [, b]) => b - a)
		.slice(0, 5);

	const topBrowsers = stats.clicks
		.filter(c => c.userAgent)
		.reduce((acc, click) => {
			const ua = click.userAgent || 'Unknown';
			const browser = ua.includes('Chrome') ? 'Chrome' :
				ua.includes('Firefox') ? 'Firefox' :
					ua.includes('Safari') ? 'Safari' :
						ua.includes('Edge') ? 'Edge' : 'Other';
			acc[browser] = (acc[browser] || 0) + 1;
			return acc;
		}, {} as Record<string, number>);

	const sortedBrowsers = Object.entries(topBrowsers).sort(([, a], [, b]) => b - a);

	return (
		<div className="url-detail">
			<Link to="/" className="url-detail-back">← Back to list</Link>

			<h1>Analytics for {stats.shortCode}</h1>

			<div className="url-info-card">
				<p><strong>Original URL:</strong> {stats.originalUrl}</p>
				<p><strong>Created:</strong> {new Date(stats.createdAt).toLocaleString()}</p>
				{stats.revokedAt && (
					<p className="url-info-revoked"><strong>Revoked:</strong> {new Date(stats.revokedAt).toLocaleString()}</p>
				)}
			</div>

			<div className="stats-grid">
				<div className="stat-card stat-card-primary">
					<div className="stat-value">{stats.totalClicks}</div>
					<div className="stat-label">Total Clicks</div>
				</div>
				<div className="stat-card stat-card-success">
					<div className="stat-value">{stats.uniqueVisitors}</div>
					<div className="stat-label">Unique Visitors</div>
				</div>
			</div>

			{chartData.length > 0 && (
				<div className="chart-section">
					<h2>Clicks Over Time</h2>
					<ResponsiveContainer width="100%" height={300}>
						<LineChart data={chartData}>
							<CartesianGrid strokeDasharray="3 3"/>
							<XAxis dataKey="date"/>
							<YAxis/>
							<Tooltip/>
							<Line type="monotone" dataKey="clicks" stroke="#007bff" strokeWidth={2}/>
						</LineChart>
					</ResponsiveContainer>
				</div>
			)}

			<div className="analytics-grid">
				{sortedReferers.length > 0 && (
					<div className="analytics-section">
						<h2>Top Referers</h2>
						<table className="analytics-table">
							<thead>
							<tr>
								<th>Referer</th>
								<th>Clicks</th>
							</tr>
							</thead>
							<tbody>
							{sortedReferers.map(([ref, count]) => (
								<tr key={ref}>
									<td className="table-cell-truncate">{ref}</td>
									<td>{count}</td>
								</tr>
							))}
							</tbody>
						</table>
					</div>
				)}

				{sortedBrowsers.length > 0 && (
					<div className="analytics-section">
						<h2>Browser Breakdown</h2>
						<table className="analytics-table">
							<thead>
							<tr>
								<th>Browser</th>
								<th>Clicks</th>
							</tr>
							</thead>
							<tbody>
							{sortedBrowsers.map(([browser, count]) => (
								<tr key={browser}>
									<td>{browser}</td>
									<td>{count}</td>
								</tr>
							))}
							</tbody>
						</table>
					</div>
				)}
			</div>

			{stats.clicks.length > 0 && (
				<div className="recent-clicks-section">
					<h2>Recent Clicks</h2>
					<table className="recent-clicks-table">
						<thead>
						<tr>
							<th>Time</th>
							<th>User Agent</th>
							<th>Referer</th>
						</tr>
						</thead>
						<tbody>
						{stats.clicks.slice(0, 10).map((click, i) => (
							<tr key={i}>
								<td>{new Date(click.clickedAt).toLocaleString()}</td>
								<td className="table-cell-truncate">{click.userAgent || 'Unknown'}</td>
								<td className="table-cell-truncate">{click.referer || 'Direct'}</td>
							</tr>
						))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}