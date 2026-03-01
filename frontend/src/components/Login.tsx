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
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '1rem'
        }}>
            <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                padding: '3.5rem 3rem',
                borderRadius: '24px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                textAlign: 'center',
                maxWidth: '450px',
                width: '100%',
                border: '1px solid rgba(255, 255, 255, 0.3)'
            }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
                <h1 style={{
                    marginBottom: '0.75rem',
                    fontSize: '2rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: '800'
                }}>
                    DevSecOps Dashboard
                </h1>
                <p style={{
                    marginBottom: '2.5rem',
                    color: '#6b7280',
                    fontSize: '1.1rem',
                    lineHeight: '1.6'
                }}>
                    Análisis automático de seguridad para tus Pull Requests
                </p>
                <button
                    onClick={() => loginWithRedirect()}
                    style={{
                        padding: '14px 40px',
                        fontSize: '1.1rem',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontWeight: '700',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                        width: '100%'
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.5)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }}
                >
                    Iniciar Sesión con Auth0
                </button>
                <div style={{
                    marginTop: '2rem',
                    padding: '1rem',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    color: '#6b7280'
                }}>
                    <strong>✨ Características:</strong>
                    <div style={{ marginTop: '0.5rem', textAlign: 'left' }}>
                        • Detección de secretos<br />
                        • Análisis de mejores prácticas<br />
                        • Reportes en tiempo real
                    </div>
                </div>
            </div>
        </div>
    );
}
