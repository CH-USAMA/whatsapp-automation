import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, MessageCircle, Users, AlertCircle, CheckCircle2, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

function Dashboard() {
    const [stats, setStats] = useState({ totalAmount: 0, messageCount: 0, contactCount: 0, pendingPayments: 0 });
    const [wsStatus, setWsStatus] = useState({ status: 'disconnected', qr: null });
    const [loading, setLoading] = useState(true);
    const [health, setHealth] = useState(null);

    useEffect(() => {
        fetchStats();
        fetchWsStatus();
        fetchHealth();
        const wsInterval = setInterval(fetchWsStatus, 5000); // Poll status every 5s
        const healthInterval = setInterval(fetchHealth, 10000);
        return () => { clearInterval(wsInterval); clearInterval(healthInterval); };
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const [payments, contacts] = await Promise.all([
                axios.get('/api/payments', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/contacts', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            const total = payments.data.reduce((acc, curr) => acc + parseFloat(curr.amount), 0);
            const pending = payments.data.filter(p => p.status === 'pending').length;

            setStats({
                totalAmount: total.toFixed(2),
                messageCount: payments.data.length,
                contactCount: contacts.data.length,
                pendingPayments: pending
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchWsStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/whatsapp/status', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setWsStatus(res.data);
        } catch (err) {
            console.error('Error fetching WS status:', err);
        }
    };

    const fetchHealth = async () => {
        try {
            const res = await axios.get('/api/health');
            setHealth(res.data);
        } catch (e) {
            setHealth(null);
        }
    };

    const formatUptime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        return `${h}h ${m}m`;
    };
    const formatMB = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

    const cards = [
        { label: 'Total Paid', value: `R ${stats.totalAmount}`, icon: <DollarSign size={24} />, color: '#10b981' },
        { label: 'Total Payments', value: stats.messageCount, icon: <MessageCircle size={24} />, color: '#3b82f6' },
        { label: 'Total Contacts', value: stats.contactCount, icon: <Users size={24} />, color: '#f59e0b' },
        { label: 'Pending Verification', value: stats.pendingPayments, icon: <AlertCircle size={24} />, color: '#ef4444' },
    ];

    return (
        <div>
            <h1 style={{ marginBottom: '30px' }}>Dashboard Summary</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                {cards.map((card, i) => (
                    <div key={i} className="glass-card" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ padding: '12px', borderRadius: '12px', background: `${card.color}15`, color: card.color }}>
                            {card.icon}
                        </div>
                        <div>
                            <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '4px' }}>{card.label}</p>
                            <h2 style={{ fontSize: '24px', fontWeight: '700' }}>{card.value}</h2>
                        </div>
                    </div>
                ))}
            </div>

            {/* System Health Bar */}
            <div className="glass-card" style={{ padding: '14px 25px', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '30px', flexWrap: 'wrap', borderLeft: `4px solid ${health ? '#10b981' : '#ef4444'}` }}>
                {health ? (
                    <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981', animation: 'pulse 2s infinite' }}></div>
                            <span style={{ fontWeight: '600', color: '#10b981', fontSize: '14px' }}>System Online</span>
                        </div>
                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>⏱ Uptime: <strong style={{ color: 'white' }}>{formatUptime(health.uptime)}</strong></span>
                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>🧠 RAM: <strong style={{ color: 'white' }}>{formatMB(health.memory.rss)}</strong></span>
                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>⚙️ Heap: <strong style={{ color: 'white' }}>{formatMB(health.memory.heapUsed)} / {formatMB(health.memory.heapTotal)}</strong></span>
                    </>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertCircle size={16} color="#ef4444" />
                        <span style={{ fontSize: '14px', color: '#ef4444' }}>Backend Unreachable</span>
                    </div>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '20px' }}>
                <div className="glass-card" style={{ padding: '30px' }}>
                    <h3>Recent Activity</h3>
                    <p style={{ color: '#94a3b8', marginTop: '10px' }}>System is monitoring incoming WhatsApp messages for payment confirmation...</p>
                    <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', borderLeft: `4px solid ${wsStatus.status === 'connected' ? '#10b981' : '#f59e0b'}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {wsStatus.status === 'connected' ? <CheckCircle2 color="#10b981" size={18} /> : <AlertCircle color="#f59e0b" size={18} />}
                            <p style={{ fontSize: '14px' }}>
                                <strong>WhatsApp Status:</strong> {wsStatus.status.replace('_', ' ').toUpperCase()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '30px', textAlign: 'center' }}>
                    <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <QrCode size={20} /> Connection QR
                    </h4>
                    {wsStatus.status === 'connected' ? (
                        <div style={{ padding: '40px 20px' }}>
                            <CheckCircle2 size={48} color="#10b981" style={{ marginBottom: '15px' }} />
                            <p style={{ color: '#10b981', fontWeight: '600' }}>WhatsApp Connected</p>
                            <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '5px' }}>Your session is active and logging messages.</p>
                        </div>
                    ) : wsStatus.qr ? (
                        <div style={{ background: 'white', padding: '15px', borderRadius: '12px', display: 'inline-block' }}>
                            <QRCodeSVG value={wsStatus.qr} size={200} />
                        </div>
                    ) : (
                        <div style={{ padding: '40px 20px', color: '#94a3b8' }}>
                            <p>Waiting for QR code...</p>
                            <p style={{ fontSize: '12px', marginTop: '10px' }}>Ensure the backend service is running.</p>
                        </div>
                    )}
                    {wsStatus.qr && <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '15px' }}>Scan this QR with WhatsApp to connect.</p>}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
