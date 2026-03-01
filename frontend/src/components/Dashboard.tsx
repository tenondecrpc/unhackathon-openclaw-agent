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

const SEVERITY_LABELS = {
    critical: 'Crítico',
    high: 'Alto',
    medium: 'Medio',
    low: 'Bajo'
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
        <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            {/* Header */}
            <header style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                padding: '1.25rem 2rem',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '3px solid #667eea'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '2rem' }}>🔒</span>
                    <h1 style={{ margin: 0, fontSize: '1.75rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: '700' }}>
                        DevSecOps Dashboard
                    </h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: '#f3f4f6', borderRadius: '8px' }}>
                        <span style={{ fontSize: '1.25rem' }}>👤</span>
                        <span style={{ fontWeight: '500' }}>{user?.name || user?.email}</span>
                    </div>
                    <button
                        onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                        style={{
                            padding: '10px 20px',
                            background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '0.95rem',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            boxShadow: '0 2px 4px rgba(220, 38, 38, 0.3)'
                        }}
                        onMouseOver={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 8px rgba(220, 38, 38, 0.4)';
                        }}
                        onMouseOut={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 2px 4px rgba(220, 38, 38, 0.3)';
                        }}
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    {metrics.bySeverity.map((item: any) => (
                        <div key={item.severity} style={{
                            background: 'white',
                            padding: '2rem 1.5rem',
                            borderRadius: '16px',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                            borderLeft: `6px solid ${COLORS[item.severity as keyof typeof COLORS]}`,
                            transition: 'transform 0.3s, box-shadow 0.3s',
                            cursor: 'pointer'
                        }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'translateY(-5px)';
                                e.currentTarget.style.boxShadow = '0 15px 40px rgba(0,0,0,0.2)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.15)';
                            }}
                        >
                            <div style={{ fontSize: '3rem', fontWeight: '800', color: COLORS[item.severity as keyof typeof COLORS], marginBottom: '0.5rem' }}>
                                {item.count}
                            </div>
                            <div style={{ textTransform: 'capitalize', color: '#6b7280', fontSize: '1.1rem', fontWeight: '600' }}>
                                {SEVERITY_LABELS[item.severity as keyof typeof SEVERITY_LABELS]}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Charts */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                    {/* Severity Distribution */}
                    <div style={{
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '16px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                        border: '1px solid rgba(102, 126, 234, 0.1)'
                    }}>
                        <h2 style={{
                            marginTop: 0,
                            marginBottom: '1.5rem',
                            fontSize: '1.5rem',
                            fontWeight: '700',
                            color: '#1f2937',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            <span>📊</span> Distribución por Severidad
                        </h2>
                        <ResponsiveContainer width="100%" height={320}>
                            <PieChart>
                                <Pie
                                    data={metrics.bySeverity}
                                    dataKey="count"
                                    nameKey="severity"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    innerRadius={50}
                                    paddingAngle={5}
                                    label={({ severity, count, percent }) =>
                                        `${SEVERITY_LABELS[severity as keyof typeof SEVERITY_LABELS]}: ${count} (${(percent * 100).toFixed(0)}%)`
                                    }
                                    labelLine={true}
                                >
                                    {metrics.bySeverity.map((entry: any) => (
                                        <Cell
                                            key={entry.severity}
                                            fill={COLORS[entry.severity as keyof typeof COLORS]}
                                            stroke="white"
                                            strokeWidth={2}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: any, name: any) => [value, SEVERITY_LABELS[name as keyof typeof SEVERITY_LABELS]]}
                                    contentStyle={{
                                        background: 'rgba(255, 255, 255, 0.95)',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                        padding: '10px'
                                    }}
                                />
                                <Legend
                                    formatter={(value: any) => SEVERITY_LABELS[value as keyof typeof SEVERITY_LABELS]}
                                    wrapperStyle={{ paddingTop: '20px' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Category Distribution */}
                    <div style={{
                        background: 'white',
                        padding: '2rem',
                        borderRadius: '16px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                        border: '1px solid rgba(102, 126, 234, 0.1)'
                    }}>
                        <h2 style={{
                            marginTop: 0,
                            marginBottom: '1.5rem',
                            fontSize: '1.5rem',
                            fontWeight: '700',
                            color: '#1f2937',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            <span>📈</span> Detecciones por Categoría
                        </h2>
                        <ResponsiveContainer width="100%" height={320}>
                            <BarChart data={metrics.byCategory}>
                                <XAxis
                                    dataKey="category"
                                    tick={{ fill: '#6b7280', fontSize: 12 }}
                                    axisLine={{ stroke: '#e5e7eb' }}
                                />
                                <YAxis
                                    tick={{ fill: '#6b7280', fontSize: 12 }}
                                    axisLine={{ stroke: '#e5e7eb' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: 'rgba(255, 255, 255, 0.95)',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                        padding: '10px'
                                    }}
                                    cursor={{ fill: 'rgba(102, 126, 234, 0.1)' }}
                                />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                <Bar
                                    dataKey="count"
                                    fill="url(#colorGradient)"
                                    radius={[8, 8, 0, 0]}
                                    maxBarSize={80}
                                />
                                <defs>
                                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#667eea" stopOpacity={1} />
                                        <stop offset="100%" stopColor="#764ba2" stopOpacity={1} />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Detections */}
                <div style={{
                    background: 'white',
                    padding: '2rem',
                    borderRadius: '16px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                    border: '1px solid rgba(102, 126, 234, 0.1)'
                }}>
                    <h2 style={{
                        marginTop: 0,
                        marginBottom: '1.5rem',
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        color: '#1f2937',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>🔍</span> Detecciones Recientes
                    </h2>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                            <thead>
                                <tr style={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white'
                                }}>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', borderTopLeftRadius: '8px' }}>PR</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Repo</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Severidad</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Categoría</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Descripción</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', borderTopRightRadius: '8px' }}>Archivo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {metrics.recent.map((detection: any, index: number) => (
                                    <tr
                                        key={detection.id}
                                        style={{
                                            borderBottom: '1px solid #f3f4f6',
                                            background: index % 2 === 0 ? 'white' : '#f9fafb',
                                            transition: 'background 0.2s'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.background = '#f3f4f6'}
                                        onMouseOut={(e) => e.currentTarget.style.background = index % 2 === 0 ? 'white' : '#f9fafb'}
                                    >
                                        <td style={{ padding: '1rem', fontWeight: '600', color: '#667eea' }}>#{detection.pr_number}</td>
                                        <td style={{ padding: '1rem', color: '#374151', fontWeight: '500' }}>{detection.repo_name}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                padding: '6px 12px',
                                                borderRadius: '6px',
                                                fontSize: '0.875rem',
                                                fontWeight: '600',
                                                background: COLORS[detection.severity as keyof typeof COLORS] + '20',
                                                color: COLORS[detection.severity as keyof typeof COLORS],
                                                textTransform: 'capitalize'
                                            }}>
                                                {SEVERITY_LABELS[detection.severity as keyof typeof SEVERITY_LABELS]}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', color: '#374151' }}>
                                            <span style={{
                                                padding: '6px 12px',
                                                borderRadius: '6px',
                                                fontSize: '0.875rem',
                                                background: '#f3f4f6',
                                                fontWeight: '500'
                                            }}>
                                                {detection.category}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', maxWidth: '350px', color: '#6b7280', lineHeight: '1.5' }}>{detection.description}</td>
                                        <td style={{ padding: '1rem', fontSize: '0.875rem', color: '#9ca3af', fontFamily: 'monospace' }}>
                                            {detection.file}
                                            {detection.line && <span style={{ color: '#667eea', fontWeight: '600' }}>:{detection.line}</span>}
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
