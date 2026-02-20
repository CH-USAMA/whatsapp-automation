import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    User, Phone, BookOpen, Send, Edit2, History, X,
    MessageSquare, CheckCircle2, ShieldCheck, ShieldAlert,
    Filter, Trash2, AlertTriangle, Plus, ChevronLeft, ChevronRight, UserPlus
} from 'lucide-react';

function Contacts() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');

    // Modals & Selection
    const [selectedContact, setSelectedContact] = useState(null);
    const [modalType, setModalType] = useState(null); // 'message', 'edit', 'history', 'delete', 'add'

    // Forms
    const [messageText, setMessageText] = useState('');
    const [editData, setEditData] = useState({ name: '', notes: '', is_whitelisted: false });
    const [newData, setNewData] = useState({ name: '', phone: '', notes: '', is_whitelisted: true });

    // History
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    // UI Feedback
    const [successMsg, setSuccessMsg] = useState('');
    const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'whitelisted', 'pending'

    useEffect(() => {
        fetchContacts();
    }, [page, searchTerm]);

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/contacts?page=${page}&limit=${limit}&search=${searchTerm}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setContacts(res.data.contacts);
            setTotal(res.data.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const openModal = async (contact, type) => {
        setSelectedContact(contact);
        setModalType(type);
        setSuccessMsg('');

        if (type === 'edit') {
            setEditData({
                name: contact.name || '',
                notes: contact.notes || '',
                is_whitelisted: !!contact.is_whitelisted
            });
        } else if (type === 'history') {
            fetchHistory(contact.chat_id);
        } else if (type === 'message') {
            setMessageText('');
        } else if (type === 'add') {
            setNewData({ name: '', phone: '', notes: '', is_whitelisted: true });
        }
    };

    const closeModal = () => {
        setModalType(null);
        setSelectedContact(null);
        setHistory([]);
    };

    const fetchHistory = async (chatId) => {
        setHistoryLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/messages/${chatId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistory(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(`/api/contacts/${selectedContact.chat_id}/send`,
                { message: messageText },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessMsg('Message sent successfully!');
            setTimeout(closeModal, 1500);
        } catch (err) {
            console.error(err);
            alert('Failed to send message');
        }
    };

    const handleUpdateContact = async (e) => {
        if (e) e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/contacts/${selectedContact.id}`,
                editData,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessMsg('Contact updated successfully!');
            fetchContacts();
            setTimeout(closeModal, 1500);
        } catch (err) {
            console.error(err);
            alert('Failed to update contact');
        }
    };

    const handleAddContact = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/contacts', newData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccessMsg('New contact registered successfully!');
            fetchContacts();
            setTimeout(closeModal, 1500);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add contact');
        }
    };

    const handleDeleteContact = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/contacts/${selectedContact.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccessMsg('Contact removed successfully');
            fetchContacts();
            setTimeout(closeModal, 1500);
        } catch (err) {
            console.error(err);
            alert('Failed to delete contact');
        }
    };

    const toggleWhitelisting = async (contact) => {
        try {
            const token = localStorage.getItem('token');
            const newValue = !contact.is_whitelisted;
            await axios.put(`/api/contacts/${contact.id}`,
                {
                    name: contact.name,
                    notes: contact.notes,
                    is_whitelisted: newValue
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchContacts();
        } catch (err) {
            console.error(err);
            alert('Failed to update whitelisting status');
        }
    };

    const filteredContacts = Array.isArray(contacts) ? contacts.filter(c => {
        if (activeFilter === 'whitelisted') return c.is_whitelisted;
        if (activeFilter === 'pending') return !c.is_whitelisted;
        return true;
    }) : [];

    const totalPages = Math.ceil(total / limit);

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
                <div>
                    <h1>Contacts</h1>
                    <p style={{ color: '#94a3b8', fontSize: '14px' }}>Total Registered: {total}</p>
                </div>

                <div style={{ position: 'relative', width: '300px' }}>
                    <input
                        type="text"
                        placeholder="Search name or phone..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                        style={{ width: '100%', paddingLeft: '40px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}
                    />
                    <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}>
                        <BookOpen size={18} />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                    <div style={{ display: 'flex', gap: '5px', background: 'rgba(255,255,255,0.05)', padding: '5px', borderRadius: '10px', height: 'fit-content' }}>
                        <button
                            onClick={() => setActiveFilter('all')}
                            style={{ padding: '8px 15px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: activeFilter === 'all' ? 'var(--primary)' : 'transparent', color: activeFilter === 'all' ? 'white' : '#94a3b8', fontSize: '13px' }}
                        >All</button>
                        <button
                            onClick={() => setActiveFilter('whitelisted')}
                            style={{ padding: '8px 15px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: activeFilter === 'whitelisted' ? 'var(--primary)' : 'transparent', color: activeFilter === 'whitelisted' ? 'white' : '#94a3b8', fontSize: '13px' }}
                        >Whitelisted</button>
                        <button
                            onClick={() => setActiveFilter('pending')}
                            style={{ padding: '8px 15px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: activeFilter === 'pending' ? 'var(--primary)' : 'transparent', color: activeFilter === 'pending' ? 'white' : '#94a3b8', fontSize: '13px' }}
                        >Pending</button>
                    </div>

                    <button
                        className="btn-primary"
                        onClick={() => openModal(null, 'add')}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
                    >
                        <UserPlus size={18} /> Add Contact
                    </button>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                            <tr>
                                <th style={{ padding: '15px 20px', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Contact</th>
                                <th style={{ padding: '15px 20px', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Phone / Chat ID</th>
                                <th style={{ padding: '15px 20px', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Status</th>
                                <th style={{ padding: '15px 20px', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Notes</th>
                                <th style={{ padding: '15px 20px', color: '#94a3b8', fontWeight: '500', fontSize: '14px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading contacts...</td></tr>
                            ) : filteredContacts.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No contacts found matching the criteria.</td></tr>
                            ) : filteredContacts.map(contact => (
                                <tr key={contact.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '15px 20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: contact.is_whitelisted ? 'var(--primary)' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                                                {contact.name?.charAt(0) || '?'}
                                            </div>
                                            <span style={{ fontWeight: '500' }}>{contact.name || 'Unknown'}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px 20px' }}>
                                        <div style={{ fontSize: '14px' }}>{contact.phone || 'N/A'}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>{contact.chat_id}</div>
                                    </td>
                                    <td style={{ padding: '15px 20px' }}>
                                        {contact.is_whitelisted ? (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '11px', fontWeight: '600' }}>
                                                <ShieldCheck size={12} /> Whitelisted
                                            </span>
                                        ) : (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '20px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', fontSize: '11px', fontWeight: '600' }}>
                                                <ShieldAlert size={12} /> Pending
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '15px 20px', fontSize: '13px', color: '#94a3b8', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {contact.notes || '-'}
                                    </td>
                                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            {!contact.is_whitelisted && (
                                                <button onClick={() => toggleWhitelisting(contact)} className="btn-primary" style={{ padding: '6px 10px', fontSize: '11px', background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', border: 'none' }}>Approve</button>
                                            )}
                                            <button onClick={() => openModal(contact, 'message')} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }} title="Send Message"><Send size={18} /></button>
                                            <button onClick={() => openModal(contact, 'history')} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }} title="View History"><History size={18} /></button>
                                            <button onClick={() => openModal(contact, 'edit')} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }} title="Edit"><Edit2 size={18} /></button>
                                            <button onClick={() => openModal(contact, 'delete')} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }} title="Delete"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div style={{ padding: '15px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
                    <p style={{ fontSize: '13px', color: '#64748b' }}>
                        Showing Page {page} of {totalPages || 1}
                    </p>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(p => p - 1)}
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--border)',
                                color: page === 1 ? '#475569' : 'white',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                cursor: page === 1 ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '13px'
                            }}
                        >
                            <ChevronLeft size={16} /> Prev
                        </button>
                        <button
                            disabled={page >= totalPages}
                            onClick={() => setPage(p => p + 1)}
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid var(--border)',
                                color: page >= totalPages ? '#475569' : 'white',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontSize: '13px'
                            }}
                        >
                            Next <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {modalType && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(5px)' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: modalType === 'history' ? '750px' : '500px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {modalType === 'message' && <><Send size={20} color="var(--primary)" /> Message {selectedContact.name}</>}
                                {modalType === 'edit' && <><Edit2 size={20} color="#f59e0b" /> Edit Contact</>}
                                {modalType === 'history' && <><History size={20} color="#3b82f6" /> Conversation: {selectedContact.name}</>}
                                {modalType === 'delete' && <><Trash2 size={20} color="#ef4444" /> Delete Contact?</>}
                                {modalType === 'add' && <><UserPlus size={20} color="var(--primary)" /> Register New Contact</>}
                            </h2>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={24} /></button>
                        </div>

                        <div style={{ padding: '25px', overflowY: 'auto', flex: 1 }}>
                            {successMsg ? (
                                <div style={{ textAlign: 'center', padding: '40px' }}>
                                    <CheckCircle2 size={48} color="var(--primary)" style={{ marginBottom: '15px' }} />
                                    <p style={{ fontSize: '18px', fontWeight: '500' }}>{successMsg}</p>
                                </div>
                            ) : (
                                <>
                                    {modalType === 'add' && (
                                        <form onSubmit={handleAddContact}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Full Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="John Doe"
                                                        value={newData.name}
                                                        onChange={(e) => setNewData({ ...newData, name: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>WhatsApp Number</label>
                                                    <input
                                                        type="text"
                                                        placeholder="27712345678"
                                                        value={newData.phone}
                                                        onChange={(e) => setNewData({ ...newData, phone: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <div style={{ marginBottom: '15px' }}>
                                                <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Internal Notes</label>
                                                <textarea
                                                    placeholder="Add any specific details about this contact..."
                                                    value={newData.notes}
                                                    onChange={(e) => setNewData({ ...newData, notes: e.target.value })}
                                                    style={{ width: '100%', minHeight: '80px', padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                                />
                                            </div>
                                            <div style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px', padding: '15px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
                                                <input
                                                    type="checkbox"
                                                    id="new-whitelist"
                                                    checked={newData.is_whitelisted}
                                                    onChange={(e) => setNewData({ ...newData, is_whitelisted: e.target.checked })}
                                                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                                />
                                                <label htmlFor="new-whitelist" style={{ fontSize: '14px', cursor: 'pointer' }}>
                                                    <strong>Enable Whitelisting Immediately</strong>
                                                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>Allows parsing of payments from this contact right away.</p>
                                                </label>
                                            </div>
                                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>Register Contact</button>
                                        </form>
                                    )}

                                    {modalType === 'message' && (
                                        <form onSubmit={handleSendMessage}>
                                            <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>Sending to: <strong>{selectedContact.name} ({selectedContact.phone})</strong></p>
                                            <textarea
                                                value={messageText}
                                                onChange={(e) => setMessageText(e.target.value)}
                                                placeholder="Type your WhatsApp message..."
                                                style={{ width: '100%', minHeight: '180px', marginBottom: '20px', padding: '15px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white', outline: 'none', fontSize: '15px' }}
                                                required
                                            />
                                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                                                <Send size={18} /> Send WhatsApp Message
                                            </button>
                                        </form>
                                    )}

                                    {modalType === 'edit' && (
                                        <form onSubmit={handleUpdateContact}>
                                            <div style={{ marginBottom: '15px' }}>
                                                <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Name</label>
                                                <input
                                                    type="text"
                                                    value={editData.name}
                                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div style={{ marginBottom: '15px' }}>
                                                <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Notes</label>
                                                <textarea
                                                    value={editData.notes}
                                                    onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                                                    style={{ width: '100%', minHeight: '100px', padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                                />
                                            </div>
                                            <div style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px', padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                                                <input
                                                    type="checkbox"
                                                    id="edit-whitelist"
                                                    checked={editData.is_whitelisted}
                                                    onChange={(e) => setEditData({ ...editData, is_whitelisted: e.target.checked })}
                                                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                                />
                                                <label htmlFor="edit-whitelist" style={{ fontSize: '14px', cursor: 'pointer' }}>
                                                    <strong>Whitelisted Status</strong>
                                                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>Enable or disable payment parsing for this contact.</p>
                                                </label>
                                            </div>
                                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>Save Changes</button>
                                        </form>
                                    )}

                                    {modalType === 'history' && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', paddingBottom: '10px' }}>
                                            {historyLoading ? (
                                                <p style={{ textAlign: 'center', padding: '40px' }}>Loading conversation history...</p>
                                            ) : history.length === 0 ? (
                                                <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                                                    <MessageSquare size={48} style={{ opacity: 0.1, marginBottom: '15px' }} />
                                                    <p>No messages found for this contact.</p>
                                                </div>
                                            ) : history.map(m => (
                                                <div key={m.id} style={{
                                                    alignSelf: m.from_me ? 'flex-end' : 'flex-start',
                                                    maxWidth: '80%',
                                                    background: m.from_me ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.05)',
                                                    padding: '14px 18px',
                                                    borderRadius: m.from_me ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                                                    border: '1px solid var(--border)',
                                                    textAlign: m.from_me ? 'right' : 'left',
                                                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                                                }}>
                                                    {m.file_name && m.mimetype?.includes('image') && (
                                                        <div style={{ marginBottom: '10px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                            <img
                                                                src={`http://localhost:5000/uploads/${m.file_name}`}
                                                                alt="Attachment"
                                                                style={{ width: '100%', display: 'block', maxHeight: '300px', objectFit: 'contain' }}
                                                            />
                                                        </div>
                                                    )}
                                                    {m.file_name && !m.mimetype?.includes('image') && (
                                                        <a
                                                            href={`http://localhost:5000/uploads/${m.file_name}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '10px',
                                                                padding: '10px',
                                                                background: 'rgba(255,255,255,0.05)',
                                                                borderRadius: '8px',
                                                                textDecoration: 'none',
                                                                color: 'var(--primary)',
                                                                marginBottom: '10px',
                                                                fontSize: '13px'
                                                            }}
                                                        >
                                                            <div style={{ width: '32px', height: '32px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                <BookOpen size={16} />
                                                            </div>
                                                            <div style={{ overflow: 'hidden' }}>
                                                                <div style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{m.file_name.split('_').slice(1).join('_')}</div>
                                                                <div style={{ fontSize: '10px', color: '#64748b' }}>{m.mimetype}</div>
                                                            </div>
                                                        </a>
                                                    )}
                                                    <p style={{ fontSize: '14px', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{m.body || (m.file_name ? '' : '(No content)')}</p>
                                                    <div style={{ display: 'flex', justifyContent: m.from_me ? 'flex-end' : 'space-between', alignItems: 'center', marginTop: '8px', gap: '15px' }}>
                                                        {!m.from_me && m.amount && (
                                                            <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 'bold' }}>PARSED: R {m.amount}</span>
                                                        )}
                                                        <span style={{ fontSize: '10px', color: '#64748b' }}>{new Date(m.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</span>
                                                        {m.from_me && (
                                                            <span style={{ fontSize: '10px', color: 'var(--primary)', fontStyle: 'italic', fontWeight: '500' }}>SENT BY ADMIN</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {modalType === 'delete' && (
                                        <div style={{ textAlign: 'center', padding: '10px' }}>
                                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                                <AlertTriangle size={40} color="#ef4444" />
                                            </div>
                                            <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Confirm Removal</h3>
                                            <p style={{ marginBottom: '30px', color: '#94a3b8', lineHeight: '1.6' }}>Are you sure you want to remove <strong>{selectedContact.name}</strong> from your payment tracking system? This action cannot be undone.</p>
                                            <div style={{ display: 'flex', gap: '15px' }}>
                                                <button onClick={closeModal} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', padding: '14px', borderRadius: '10px', cursor: 'pointer', fontWeight: '500' }}>Cancel</button>
                                                <button onClick={handleDeleteContact} style={{ flex: 1, background: '#ef4444', border: 'none', color: 'white', padding: '14px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>Remove Permanently</button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Contacts;
