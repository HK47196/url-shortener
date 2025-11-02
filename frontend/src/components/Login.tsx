import {useState} from 'react';
import {useAuth} from '../api/AuthContext';
import './styles/Login.css';

export function Login() {
	const [key, setKey] = useState('');
	const [error, setError] = useState('');
	const {setApiKey} = useAuth();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		if (!key.trim()) {
			setError('API key is required');
			return;
		}

		try {
			const response = await fetch('http://localhost:3000/api/admin/urls', {
				headers: {
					'Authorization': `Bearer ${key}`,
				},
			});

			if (response.ok) {
				setApiKey(key);
			} else if (response.status === 403) {
				setError('Invalid API key');
			} else {
				setError('Failed to verify API key');
			}
		} catch (err) {
			setError('Failed to connect to server');
		}
	};

	return (
		<div className="login-container">
			<h2>Admin Login</h2>
			<form onSubmit={handleSubmit}>
				<div className="login-form-group">
					<label htmlFor="apiKey">
						API Key:
					</label>
					<input
						id="apiKey"
						type="password"
						value={key}
						onChange={(e) => setKey(e.target.value)}
						className="login-input"
					/>
				</div>
				{error && (
					<div className="login-error">
						{error}
					</div>
				)}
				<button type="submit" className="login-button">
					Login
				</button>
			</form>
		</div>
	);
}