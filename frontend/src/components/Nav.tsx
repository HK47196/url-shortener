import {Link} from 'react-router-dom';
import {useAuth} from '../api/AuthContext';
import './styles/Nav.css';

export function Nav() {
	const {logout} = useAuth();

	return (
		<nav className="nav">
			<div className="nav-links">
				<Link to="/" className="nav-link nav-brand">
					URL Shortener Admin
				</Link>
				<Link to="/" className="nav-link">
					URLs
				</Link>
				<Link to="/blacklist" className="nav-link">
					Blacklist
				</Link>
			</div>
			<button onClick={logout} className="nav-logout">
				Logout
			</button>
		</nav>
	);
}