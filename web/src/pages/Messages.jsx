import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MessageCircle, FileText, CheckCircle2, AlertCircle, Info } from 'lucide-react';

function Messages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 10000); // Refresh every 10s
        return () => clearInterval(interval);
    }, []);

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/messages', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredMessages = messages.filter(m =>
        m.contact_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.body?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1>Message Tracker</h1>
                    <p style={{ color: '#94a3b8', fontSize: '14px' }}>Real-time view of incoming WhatsApp messages and how the system parses them.</p>
                </div>
                <div style={{ position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder="Search messages..."
                        style={{ paddingLeft: '40px', width: '300px' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {loading && messages.length === 0 ? (
                    <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>Loading tracker data...</div>
                ) : filteredMessages.length === 0 ? (
                    <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>No messages tracked yet.</div>
                ) : filteredMessages.map(m => (
                    <div key={m.id} className="glass-card" style={{ padding: '20px', borderLeft: `4px solid ${m.amount ? '#10b981' : '#3b82f6'}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                            <div>
                                <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <MessageCircle size={16} color="#94a3b8" /> {m.contact_name}
                                </h4>
                                <span style={{ fontSize: '12px', color: '#64748b' }}>{new Date(m.timestamp).toLocaleString()}</span>
                            </div>
                            {m.amount ? (
                                <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                                    PARSED: R {m.amount}
                                </div>
                            ) : (
                                <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                                    CHAT ONLY
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
                                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '5px', textTransform: 'uppercase' }}>Raw Input / Body</p>
                                <p style={{ fontSize: '14px', whiteSpace: 'pre-wrap' }}>{m.body || '(Media file)'}</p>
                                {m.ocr_text && (
                                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                        <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '5px' }}>OCR EXTRACTED TEXT</p>
                                        <p style={{ fontSize: '12px', color: '#cbd5e1', fontStyle: 'italic' }}>{m.ocr_text.substring(0, 200)}...</p>
                                    </div>
                                )}
                            </div>

                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
                                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '5px', textTransform: 'uppercase' }}>Parser Results</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>Amount:</span>
                                        <span style={{ fontWeight: '600', color: m.amount ? '#10b981' : '#ef4444' }}>{m.amount ? `R ${m.amount}` : 'Not Found'}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>Reference:</span>
                                        <span style={{ fontSize: '13px' }}>{m.reference_number || 'N/A'}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '13px', color: '#94a3b8' }}>Status:</span>
                                        <span style={{ fontSize: '12px', textTransform: 'uppercase' }}>{m.payment_status || 'NOT CREATED'}</span>
                                    </div>
                                </div>
                                {m.amount && (
                                    <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '6px', fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <CheckCircle2 size={14} /> Successfully logged as payment.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Messages;
