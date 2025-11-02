import {useState, useEffect} from 'react';
import {useAuth} from '../api/AuthContext';
import type {BlacklistedDomain} from '../types/api';
import './styles/Blacklist.css';

export function Blacklist() {
	const {client} = useAuth();
	const [domains, setDomains] = useState<BlacklistedDomain[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [newDomain, setNewDomain] = useState('');
	const [adding, setAdding] = useState(false);

	useEffect(() => {
		loadDomains();
	}, []);

	const loadDomains = async () => {
		if (!client) return;

		try {
			setLoading(true);
			setError('');
			const data = await client.getBlacklist();
			setDomains(data.domains);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to load blacklist');
		} finally {
			setLoading(false);
		}
	};

	const handleAdd = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!client) return;

		const domain = newDomain.trim().toLowerCase();
		if (!domain) return;

		try {
			setAdding(true);
			await client.addToBlacklist(domain);
			setNewDomain('');
			await loadDomains();
		} catch (err) {
			alert(err instanceof Error ? err.message : 'Failed to add domain');
		} finally {
			setAdding(false);
		}
	};

	const handleRemove = async (domain: string) => {
		if (!client) return;
		if (!confirm(`Remove ${domain} from blacklist?`)) return;

		try {
			await client.removeFromBlacklist(domain);
			await loadDomains();
		} catch (err) {
			alert(err instanceof Error ? err.message : 'Failed to remove domain');
		}
	};

	if (loading) return <div className="blacklist-loading">Loading...</div>;
	if (error) return <div className="blacklist-error">{error}</div>;

	return (
		<div className="blacklist">
			<h1>Domain Blacklist</h1>

			<form onSubmit={handleAdd} className="blacklist-add-form">
				<input
					type="text"
					value={newDomain}
					onChange={(e) => setNewDomain(e.target.value)}
					placeholder="example.com"
					disabled={adding}
					className="blacklist-input"
				/>
				<button
					type="submit"
					disabled={adding}
					className="blacklist-add-button"
				>
					{adding ? 'Adding...' : 'Add Domain'}
				</button>
			</form>

			{domains.length === 0 ? (
				<p className="blacklist-empty">No blacklisted domains.</p>
			) : (
				<table className="blacklist-table">
					<thead>
					<tr>
						<th>Domain</th>
						<th>Added</th>
						<th>Actions</th>
					</tr>
					</thead>
					<tbody>
					{domains.map((domain) => (
						<tr key={domain.id}>
							<td className="blacklist-domain">{domain.domain}</td>
							<td>{new Date(domain.createdAt).toLocaleDateString()}</td>
							<td>
								<button
									onClick={() => handleRemove(domain.domain)}
									className="blacklist-remove-button"
								>
									Remove
								</button>
							</td>
						</tr>
					))}
					</tbody>
				</table>
			)}
		</div>
	);
}