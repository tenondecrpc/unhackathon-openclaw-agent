import { useAuth0 } from '@auth0/auth0-react';
import Dashboard from './components/Dashboard';
import Login from './components/Login';

function App() {
    const { isAuthenticated, isLoading } = useAuth0();

    if (isLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <div>Cargando...</div>
            </div>
        );
    }

    return isAuthenticated ? <Dashboard /> : <Login />;
}

export default App;
