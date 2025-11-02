import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import {AuthProvider, useAuth} from './api/AuthContext';
import {Login} from './components/Login';
import {Nav} from './components/Nav';
import {UrlList} from './pages/UrlList';
import {UrlDetail} from './pages/UrlDetail';
import {Blacklist} from './pages/Blacklist';

function ProtectedRoutes() {
	const {apiKey} = useAuth();

	if (!apiKey) {
		return <Login/>;
	}

	return (
		<>
			<Nav/>
			<Routes>
				<Route path="/" element={<UrlList/>}/>
				<Route path="/urls/:shortCode" element={<UrlDetail/>}/>
				<Route path="/blacklist" element={<Blacklist/>}/>
				<Route path="*" element={<Navigate to="/" replace/>}/>
			</Routes>
		</>
	);
}

function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<ProtectedRoutes/>
			</BrowserRouter>
		</AuthProvider>
	);
}

export default App