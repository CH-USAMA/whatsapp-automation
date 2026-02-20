import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Zap, MessageSquare, Code, Database, Plus, Trash2,
    Save, Play, AlertCircle, CheckCircle2, X, RefreshCw,
    MessageCircle, Search, Edit2
} from 'lucide-react';

function Automation() {
    const [activeTab, setActiveTab] = useState('replies');
    const [replies, setReplies] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [templateData, setTemplateData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form States
    const [showReplyModal, setShowReplyModal] = useState(false);
    const [newReply, setNewReply] = useState({ keyword: '', response: '', match_type: 'contains' });

    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [newTemplate, setNewTemplate] = useState({
        name: '',
        easy_format: '',
        pattern_regex: '',
        reply_message: ''
    });

    const [testMsg, setTestMsg] = useState('');
    const [testResult, setTestResult] = useState(null);

    // Dynamic Explorer State
    const [showExplorer, setShowExplorer] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [explorerData, setExplorerData] = useState([]);
    const [explorerLoading, setExplorerLoading] = useState(false);
    const [explorerSearch, setExplorerSearch] = useState('');

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            if (activeTab === 'replies') {
                const res = await axios.get('/api/automation/replies', { headers });
                setReplies(res.data);
            } else if (activeTab === 'templates') {
                const res = await axios.get('/api/automation/templates', { headers });
                setTemplates(res.data);
            } else if (activeTab === 'data') {
                const res = await axios.get('/api/automation/data', { headers });
                setTemplateData(res.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddReply = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/automation/replies', newReply, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowReplyModal(false);
            setNewReply({ keyword: '', response: '', match_type: 'contains' });
            fetchData();
        } catch (err) {
            alert('Failed to add reply');
        }
    };

    const handleAddTemplate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const data = {
                name: newTemplate.name,
                easy_format: newTemplate.easy_format,
                pattern_regex: newTemplate.pattern_regex,
                reply_message: newTemplate.reply_message
            };

            if (editingTemplate) {
                await axios.put(`/api/automation/templates/${editingTemplate.id}`, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/automation/templates', data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            setShowTemplateModal(false);
            setEditingTemplate(null);
            setNewTemplate({ name: '', pattern_regex: '', easy_format: '', reply_message: '' });
            fetchData();
        } catch (err) {
            alert('Failed to save template: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleDelete = async (type, id) => {
        if (!window.confirm('Are you sure you want to delete this rule?')) return;
        try {
            const token = localStorage.getItem('token');
            const endpoint = type === 'reply' ? `/api/automation/replies/${id}` : `/api/automation/templates/${id}`;
            await axios.delete(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) {
            alert('Delete failed');
        }
    };

    const handleEditTemplate = (template) => {
        setEditingTemplate(template);
        setNewTemplate({
            name: template.name,
            easy_format: template.easy_format || '',
            pattern_regex: template.pattern_regex || '',
            reply_message: template.reply_message || ''
        });
        setShowTemplateModal(true);
    };

    const handleViewExplorer = async (template) => {
        setSelectedTemplate(template);
        setShowExplorer(true);
        setExplorerLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/automation/templates/${template.id}/data`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setExplorerData(res.data);
        } catch (err) {
            alert('Failed to load table data');
        } finally {
            setExplorerLoading(false);
        }
    };

    const exportToCSV = () => {
        if (explorerData.length === 0) return;
        const keys = Object.keys(explorerData[0]);
        const headers = keys.join(',');
        const rows = explorerData.map(row =>
            keys.map(k => {
                let val = row[k] === null ? '' : row[k];
                if (typeof val === 'object') val = JSON.stringify(val);
                return `"${String(val).replace(/"/g, '""')}"`;
            }).join(',')
        ).join('\n');

        const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedTemplate.name}_data.csv`;
        a.click();
    };

    const handleTest = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('/api/automation/test', { message: testMsg }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTestResult(res.data);
        } catch (err) {
            alert('Simulation failed');
        } finally {
            setLoading(false);
        }
    };

    const handleTextareaInput = (e) => {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1>Automation & AI</h1>
                    <p style={{ color: '#94a3b8', fontSize: '14px' }}>Configure auto-replies and dynamic message parsing templates.</p>
                </div>
                <button
                    onClick={() => {
                        if (activeTab === 'replies') {
                            setShowReplyModal(true);
                        } else {
                            setEditingTemplate(null);
                            setNewTemplate({ name: '', pattern_regex: '', easy_format: '', reply_message: '' });
                            setShowTemplateModal(true);
                        }
                    }}
                    className="btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Plus size={18} /> Add {activeTab === 'replies' ? 'Auto-Reply' : 'Template'}
                </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <div style={{ position: 'relative', maxWidth: '400px' }}>
                    <input
                        type="text"
                        placeholder={`Search ${activeTab}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '100%', paddingLeft: '40px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}
                    />
                    <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                        <Play size={16} /> {/* Using Play as a search icon placeholder if Search is not imported, but let's assume we can use Search if imported */}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', borderBottom: '1px solid var(--border)', paddingBottom: '1px' }}>
                <button onClick={() => setActiveTab('replies')} className={`tab-btn ${activeTab === 'replies' ? 'active' : ''}`} style={tabStyle(activeTab === 'replies')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><MessageSquare size={18} /> Auto-Replies</div>
                </button>
                <button onClick={() => setActiveTab('templates')} className={`tab-btn ${activeTab === 'templates' ? 'active' : ''}`} style={tabStyle(activeTab === 'templates')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Code size={18} /> Dynamic Templates</div>
                </button>
                <button onClick={() => setActiveTab('data')} className={`tab-btn ${activeTab === 'data' ? 'active' : ''}`} style={tabStyle(activeTab === 'data')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Database size={18} /> Extracted Data</div>
                </button>
                <button onClick={() => setActiveTab('test')} className={`tab-btn ${activeTab === 'test' ? 'active' : ''}`} style={tabStyle(activeTab === 'test')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Play size={18} /> Test Console</div>
                </button>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                {activeTab === 'replies' && (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Keyword</th>
                                <th>Response</th>
                                <th>Match</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? <tr><td colSpan="5" className="text-center">Loading...</td></tr> :
                                replies.filter(r => r.keyword.toLowerCase().includes(searchTerm.toLowerCase()) || r.response.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 ? <tr><td colSpan="5" className="text-center">No matching rules found.</td></tr> :
                                    replies.filter(r => r.keyword.toLowerCase().includes(searchTerm.toLowerCase()) || r.response.toLowerCase().includes(searchTerm.toLowerCase())).map(r => (
                                        <tr key={r.id}>
                                            <td><code className="badge-primary">{r.keyword}</code></td>
                                            <td className="text-truncate" style={{ maxWidth: '300px' }}>{r.response}</td>
                                            <td><span className="badge-secondary">{r.match_type.toUpperCase()}</span></td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: r.is_active ? '#10b981' : '#64748b', fontSize: '12px', fontWeight: 'bold' }}>
                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: r.is_active ? '#10b981' : '#64748b' }}></div>
                                                    {r.is_active ? 'ACTIVE' : 'DISABLED'}
                                                </div>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button onClick={() => handleDelete('reply', r.id)} className="btn-icon-danger"><Trash2 size={18} /></button>
                                            </td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                )}

                {activeTab === 'templates' && (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Template Name</th>
                                <th>Format / Pattern</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? <tr><td colSpan="3" className="text-center">Loading...</td></tr> :
                                templates.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()) || (t.easy_format || '').toLowerCase().includes(searchTerm.toLowerCase())).length === 0 ? <tr><td colSpan="3" className="text-center">No matching templates found.</td></tr> :
                                    templates.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()) || (t.easy_format || '').toLowerCase().includes(searchTerm.toLowerCase())).map(t => (
                                        <tr key={t.id}>
                                            <td style={{ fontWeight: '500' }}>
                                                {t.name}
                                                {t.easy_format && <span className="badge-success" style={{ marginLeft: '8px' }}>DYNAMIC</span>}
                                            </td>
                                            <td><code className="text-blue">{t.easy_format || t.pattern_regex}</code></td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                                    {t.table_name && (
                                                        <button onClick={() => handleViewExplorer(t)} className="btn-action-primary">
                                                            <Database size={14} /> View Data
                                                        </button>
                                                    )}
                                                    <button onClick={() => handleEditTemplate(t)} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }} title="Edit">
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button onClick={() => handleDelete('template', t.id)} className="btn-icon-danger"><Trash2 size={18} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                )}

                {activeTab === 'data' && (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Contact</th>
                                <th>Phone</th>
                                <th>Template</th>
                                <th>Extracted Data</th>
                                <th>Amount</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? <tr><td colSpan="6" className="text-center">Loading...</td></tr> :
                                templateData.filter(d =>
                                    (d.contact_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (d.contact_phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (d.template_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    JSON.stringify(d.extracted_data).toLowerCase().includes(searchTerm.toLowerCase())
                                ).length === 0 ? <tr><td colSpan="6" className="text-center">No matching data hits found.</td></tr> :
                                    templateData.filter(d =>
                                        (d.contact_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        (d.contact_phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        (d.template_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        JSON.stringify(d.extracted_data).toLowerCase().includes(searchTerm.toLowerCase())
                                    ).map(d => (
                                        <tr key={d.id}>
                                            <td>{d.contact_name}</td>
                                            <td style={{ fontSize: '12px', color: '#94a3b8' }}>{d.contact_phone}</td>
                                            <td><span className="badge-blue">{d.template_name}</span></td>
                                            <td style={{ fontSize: '12px' }}>
                                                {Object.entries(d.extracted_data).map(([k, v]) => (
                                                    <div key={k}><strong>{k}:</strong> {v}</div>
                                                ))}
                                            </td>
                                            <td style={{ fontWeight: 'bold' }}>{d.amount ? `R ${d.amount}` : '-'}</td>
                                            <td style={{ fontSize: '12px', color: '#94a3b8' }}>{new Date(d.created_at).toLocaleString()}</td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                )}

                {activeTab === 'test' && (
                    <div style={{ padding: '30px', maxWidth: '800px' }}>
                        <div style={{ marginBottom: '25px' }}>
                            <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Live Simulation Console</h3>
                            <p style={{ color: '#94a3b8', fontSize: '14px' }}>Enter a sample WhatsApp message to see how the bot would respond and what data it would extract.</p>
                        </div>
                        <form onSubmit={handleTest} style={{ marginBottom: '30px' }}>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <textarea
                                    value={testMsg}
                                    onChange={(e) => setTestMsg(e.target.value)}
                                    onInput={handleTextareaInput}
                                    placeholder="e.g. PAYMENT 500 FOR INV-001 or hi"
                                    style={{ flex: 1, padding: '14px', borderRadius: '10px', minHeight: '50px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white' }}
                                    required
                                />
                                <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0 25px' }}>
                                    {loading ? 'Testing...' : 'Test Message'}
                                </button>
                            </div>
                        </form>
                        {testResult && <SimulationResult result={testResult} />}
                    </div>
                )}
            </div>

            {/* Modals */}
            {showReplyModal && (
                <div className="modal-overlay">
                    <div className="glass-card modal-content" style={{ maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header">
                            <h2>New Auto-Reply Rule</h2>
                            <button onClick={() => setShowReplyModal(false)} className="btn-close"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleAddReply} style={{ padding: '25px' }}>
                            <div className="form-group">
                                <label>Keyword / Trigger</label>
                                <textarea
                                    value={newReply.keyword}
                                    onChange={(e) => setNewReply({ ...newReply, keyword: e.target.value })}
                                    onInput={handleTextareaInput}
                                    placeholder="e.g. price, hello"
                                    style={{ width: '100%', minHeight: '45px', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Match Type</label>
                                <select value={newReply.match_type} onChange={(e) => setNewReply({ ...newReply, match_type: e.target.value })} className="form-select">
                                    <option value="contains">CONTAINS</option>
                                    <option value="exact">EXACT MATCH</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Response Message</label>
                                <textarea
                                    value={newReply.response}
                                    onChange={(e) => setNewReply({ ...newReply, response: e.target.value })}
                                    onInput={handleTextareaInput}
                                    placeholder="Bot reply text..."
                                    style={{ width: '100%', minHeight: '80px', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>Save Rule</button>
                        </form>
                    </div>
                </div>
            )}

            {showTemplateModal && (
                <div className="modal-overlay">
                    <div className="glass-card modal-content" style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="modal-header">
                            <h2>{editingTemplate ? 'Edit Template' : 'Define Custom Template'}</h2>
                            <button onClick={() => { setShowTemplateModal(false); setEditingTemplate(null); }} className="btn-close"><X size={24} /></button>
                        </div>
                        <form onSubmit={handleAddTemplate} style={{ padding: '25px' }}>
                            <div className="form-group">
                                <label>Template Name</label>
                                <input type="text" value={newTemplate.name} onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })} placeholder="e.g. Sales" required />
                            </div>
                            <div className="visual-builder-section">
                                <label className="visual-header"><Zap size={16} /> Visual Builder (Recommended)</label>
                                <textarea
                                    value={newTemplate.easy_format}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, easy_format: e.target.value, pattern_regex: '' })}
                                    onInput={handleTextareaInput}
                                    placeholder="e.g. SALE {{price}} FOR {{item}}"
                                    style={{ width: '100%', minHeight: '50px', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white', fontSize: '14px' }}
                                />
                                <p style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
                                    Use <code>{"{{variable}}"}</code> to create data fields. The system will automatically create a database table with these columns!
                                </p>
                            </div>

                            <div style={{ marginBottom: '20px', padding: '15px', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '10px', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '600', color: '#3b82f6', marginBottom: '10px' }}>
                                    <MessageCircle size={16} /> Auto-Reply (Optional)
                                </label>
                                <textarea
                                    value={newTemplate.reply_message || ''}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, reply_message: e.target.value })}
                                    onInput={handleTextareaInput}
                                    placeholder="e.g. Thanks {{customer}}, your payment of {{amount}} is confirmed!"
                                    style={{ width: '100%', minHeight: '80px', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white', fontSize: '13px' }}
                                />
                                <p style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
                                    If set, the system will automatically reply to the user. You can use <code>{"{{variable}}"}</code> extracted from the template.
                                </p>
                            </div>

                            <div style={{ padding: '15px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px', marginBottom: '20px' }}>
                                <label className="advanced-header"><Code size={16} /> Advanced: Regex Pattern</label>
                                <textarea
                                    value={newTemplate.pattern_regex}
                                    disabled={!!newTemplate.easy_format}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, pattern_regex: e.target.value })}
                                    onInput={handleTextareaInput}
                                    placeholder="e.g. PAYMENT (\d+) FOR ([\w\d]+)"
                                    style={{ width: '100%', minHeight: '45px', padding: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white', fontSize: '13px', opacity: !!newTemplate.easy_format ? 0.5 : 1 }}
                                />
                            </div>
                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>
                                {editingTemplate ? 'Update Template' : 'Deploy & Create Table'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showExplorer && (
                <div className="modal-overlay" style={{ background: 'rgba(0,0,0,0.9)' }}>
                    <div className="glass-card modal-content" style={{ maxWidth: '1000px', maxHeight: '90vh' }}>
                        <div className="modal-header">
                            <div>
                                <h2><Database size={20} color="var(--primary)" /> {selectedTemplate?.name} - Explorer</h2>
                                <p className="text-muted">Table: <code>{selectedTemplate?.table_name}</code></p>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type="text"
                                        placeholder="Search in table..."
                                        value={explorerSearch}
                                        onChange={(e) => setExplorerSearch(e.target.value)}
                                        style={{ width: '200px', padding: '8px 10px 8px 30px', fontSize: '12px' }}
                                    />
                                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                                </div>
                                <button onClick={exportToCSV} className="btn-secondary"><Save size={16} /> Export CSV</button>
                                <button onClick={() => { setShowExplorer(false); setExplorerSearch(''); }} className="btn-close"><X size={24} /></button>
                            </div>
                        </div>
                        <div className="modal-body" style={{ overflow: 'auto', padding: '20px' }}>
                            {explorerLoading ? <div className="text-center">Loading...</div> :
                                explorerData.filter(row =>
                                    Object.values(row).some(val =>
                                        String(val).toLowerCase().includes(explorerSearch.toLowerCase())
                                    )
                                ).length === 0 ? <div className="text-center text-muted">No matching records found.</div> :
                                    <table className="data-table-explorer">
                                        <thead>
                                            <tr>
                                                <th>Contact</th>
                                                {Object.keys(explorerData[0]).filter(k => !['id', 'chat_id', 'message_id', 'created_at', 'contact_name', 'phone'].includes(k)).map(key => (
                                                    <th key={key} className="text-primary">{key}</th>
                                                ))}
                                                <th>Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {explorerData.filter(row =>
                                                Object.values(row).some(val =>
                                                    String(val).toLowerCase().includes(explorerSearch.toLowerCase())
                                                )
                                            ).map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>
                                                        <div style={{ fontWeight: '500' }}>{row.contact_name || 'Unknown'}</div>
                                                        <div style={{ fontSize: '11px', color: '#64748b' }}>{row.chat_id.split('@')[0]}</div>
                                                    </td>
                                                    {Object.keys(row).filter(k => !['id', 'chat_id', 'message_id', 'created_at', 'contact_name', 'phone'].includes(k)).map(key => (
                                                        <td key={key}>{row[key]}</td>
                                                    ))}
                                                    <td className="text-muted">{new Date(row.created_at).toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                            }
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function SimulationResult({ result }) {
    return (
        <div className="fade-in result-container">
            <div className="result-header">
                {result.matched ? <CheckCircle2 color="#10b981" /> : <AlertCircle color="#ef4444" />}
                <h4>{result.matched ? 'Match Found!' : 'No Match Found'}</h4>
            </div>
            {result.matched ? (
                <div className="result-details">
                    <p><strong>Type:</strong> <span className="text-primary">{result.type.toUpperCase()}</span></p>
                    <p><strong>Source:</strong> {result.rule || result.template}</p>
                    {result.response && <p><strong>Reply:</strong> <span className="reply-text">"{result.response}"</span></p>}
                    {result.data && (
                        <div className="extracted-data-box">
                            {Object.entries(result.data).map(([k, v]) => <div key={k}><strong>{k}:</strong> {v}</div>)}
                        </div>
                    )}
                </div>
            ) : <p className="text-danger">{result.reason}</p>}
        </div>
    );
}

const tabStyle = (isActive) => ({
    padding: '12px 25px', background: 'none', border: 'none', cursor: 'pointer',
    color: isActive ? 'var(--primary)' : '#94a3b8',
    borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
    fontWeight: isActive ? '600' : '400', transition: 'all 0.3s'
});

export default Automation;
