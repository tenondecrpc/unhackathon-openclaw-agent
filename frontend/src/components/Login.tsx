import { useAuth0 } from '@auth0/auth0-react';

export default function Login() {
    const { loginWithRedirect } = useAuth0();

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
            <div style={{
                background: 'white',
                padding: '3rem',
                borderRadius: '12px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                textAlign: 'center'
            }}>
                <h1 style={{ marginBottom: '1rem', color: '#333' }}>🔒 DevSecOps Dashboard</h1>
                <p style={{ marginBottom: '2rem', color: '#666' }}>
                    Análisis de seguridad para Pull Requests
                </p>
                <button
                    onClick={() => loginWithRedirect()}
                    style={{
                        padding: '12px 32px',
                        fontSize: '16px',
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    Iniciar Sesión
                </button>
            </div>
        </div>
    );
}
