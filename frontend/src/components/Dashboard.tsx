import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = {
    critical: '#dc2626',
    high: '#ea580c',
    medium: '#f59e0b',
    low: '#84cc16'
};

export default function Dashboard() {
    const { user, logout } = useAuth0();
    const [metrics, setMetrics] = useState<any>(null);

    useEffect(() => {
        fetchMetrics();
        const interval = setInterval(fetchMetrics, 30000); // Refresh cada 30s
        return () => clearInterval(interval);
    }, []);

    const fetchMetrics = async () => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
            const response = await axios.get(`${apiUrl}/api/metrics`);
            setMetrics(response.data);
        } catch (error) {
            console.error('Error fetching metrics:', error);
        }
    };

    if (!metrics) {
        return <div style={{ padding: '2rem' }}>Cargando métricas...</div>;
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
            {/* Header */}
            <header style={{
                background: 'white',
                padding: '1rem 2rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <h1 style={{ margin: 0 }}>🔒 DevSecOps Dashboard</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span>👤 {user?.name}</span>
                    <button
                        onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                        style={{
                            padding: '8px 16px',
                            background: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {metrics.bySeverity.map((item: any) => (
                        <div key={item.severity} style={{
                            background: 'white',
                            padding: '1.5rem',
                            borderRadius: '8px',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                            borderLeft: `4px solid ${COLORS[item.severity as keyof typeof COLORS]}`
                        }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: COLORS[item.severity as keyof typeof COLORS] }}>
                                {item.count}
                            </div>
                            <div style={{ textTransform: 'capitalize', color: '#666' }}>{item.severity}</div>
                        </div>
                    ))}
                </div>

                {/* Charts */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                    {/* Severity Distribution */}
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <h2 style={{ marginTop: 0 }}>Distribución por Severidad</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={metrics.bySeverity}
                                    dataKey="count"
                                    nameKey="severity"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label
                                >
                                    {metrics.bySeverity.map((entry: any) => (
                                        <Cell key={entry.severity} fill={COLORS[entry.severity as keyof typeof COLORS]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Category Distribution */}
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                        <h2 style={{ marginTop: 0 }}>Detecciones por Categoría</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={metrics.byCategory}>
                                <XAxis dataKey="category" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" fill="#667eea" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Detections */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <h2 style={{ marginTop: 0 }}>Detecciones Recientes</h2>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>PR</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Repo</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Severidad</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Categoría</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Descripción</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Archivo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {metrics.recent.map((detection: any) => (
                                    <tr key={detection.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '0.75rem' }}>#{detection.pr_number}</td>
                                        <td style={{ padding: '0.75rem' }}>{detection.repo_name}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontSize: '0.875rem',
                                                background: COLORS[detection.severity as keyof typeof COLORS] + '20',
                                                color: COLORS[detection.severity as keyof typeof COLORS]
                                            }}>
                                                {detection.severity}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{detection.category}</td>
                                        <td style={{ padding: '0.75rem', maxWidth: '300px' }}>{detection.description}</td>
                                        <td style={{ padding: '0.75rem', fontSize: '0.875rem', color: '#666' }}>
                                            {detection.file}
                                            {detection.line && `:${detection.line}`}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
