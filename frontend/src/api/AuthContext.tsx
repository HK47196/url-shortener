import {createContext, useContext, useState, type ReactNode} from 'react';
import {ApiClient} from './client';

interface AuthContextType {
	apiKey: string | null;
	client: ApiClient | null;
	setApiKey: (key: string) => void;
	logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({children}: { children: ReactNode }) {
	const [apiKey, setApiKeyState] = useState<string | null>(() => {
		return localStorage.getItem('apiKey');
	});

	const client = apiKey ? new ApiClient(apiKey) : null;

	const setApiKey = (key: string) => {
		localStorage.setItem('apiKey', key);
		setApiKeyState(key);
	};

	const logout = () => {
		localStorage.removeItem('apiKey');
		setApiKeyState(null);
	};

	return (
		<AuthContext.Provider value={{apiKey, client, setApiKey, logout}}>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error('useAuth must be used within AuthProvider');
	}
	return context;
}