import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Search, Eye, Edit2, Trash2, X, CheckCircle2,
    AlertTriangle, Download, Calendar, User, Hash,
    FileText, CheckCircle, Clock, Ban
} from 'lucide-react';

function Payments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modals
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [modalType, setModalType] = useState(null); // 'view', 'edit', 'delete'

    // Forms
    const [editData, setEditData] = useState({ amount: '', reference_number: '', status: '', reason: '' });
    const [deleteReason, setDeleteReason] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        fetchPayments();
    }, [searchTerm]);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/payments?search=${searchTerm}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPayments(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const openModal = (payment, type) => {
        setSelectedPayment(payment);
        setModalType(type);
        setSuccessMsg('');

        if (type === 'edit') {
            setEditData({
                amount: payment.amount,
                reference_number: payment.reference_number || '',
                status: payment.status,
                reason: ''
            });
        } else if (type === 'delete') {
            setDeleteReason('');
        }
    };

    const closeModal = () => {
        setModalType(null);
        setSelectedPayment(null);
    };

    const handleUpdatePayment = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/payments/${selectedPayment.id}`,
                editData,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessMsg('Payment updated successfully');
            fetchPayments();
            setTimeout(closeModal, 1500);
        } catch (err) {
            alert('Failed to update payment');
        }
    };

    const handleDeletePayment = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/payments/${selectedPayment.id}`, {
                data: { reason: deleteReason },
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuccessMsg('Payment deleted successfully');
            fetchPayments();
            setTimeout(closeModal, 1500);
        } catch (err) {
            alert('Failed to delete payment');
        }
    };

    const filteredPayments = payments; // Now handled server-side

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h1>Payments</h1>
                    <p style={{ color: '#94a3b8', fontSize: '14px' }}>Monitor and verify all incoming transactions.</p>
                </div>

                <div style={{ position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                        type="text"
                        placeholder="Search by name, reference or amount..."
                        style={{ paddingLeft: '45px', width: '350px' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ padding: '15px 20px', textAlign: 'left', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Sender</th>
                            <th style={{ padding: '15px 20px', textAlign: 'left', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Amount</th>
                            <th style={{ padding: '15px 20px', textAlign: 'left', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Reference</th>
                            <th style={{ padding: '15px 20px', textAlign: 'left', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Status</th>
                            <th style={{ padding: '15px 20px', textAlign: 'left', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Date</th>
                            <th style={{ padding: '15px 20px', textAlign: 'right', color: '#94a3b8', fontWeight: '500', fontSize: '14px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading transaction data...</td></tr>
                        ) : filteredPayments.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>No payment records found.</td></tr>
                        ) : filteredPayments.map(p => (
                            <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                <td style={{ padding: '15px 20px' }}>
                                    <div style={{ fontWeight: '500' }}>{p.contact_name}</div>
                                    <div style={{ fontSize: '11px', color: '#64748b' }}>{p.chat_id}</div>
                                </td>
                                <td style={{ padding: '15px 20px' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '16px' }}>R {p.amount}</span>
                                </td>
                                <td style={{ padding: '15px 20px', fontSize: '14px' }}>{p.reference_number || '-'}</td>
                                <td style={{ padding: '15px 20px' }}>
                                    <span style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '11px',
                                        fontWeight: '600',
                                        background: p.status === 'verified' ? 'rgba(16, 185, 129, 0.1)' : p.status === 'rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                                        color: p.status === 'verified' ? '#10b981' : p.status === 'rejected' ? '#ef4444' : '#eab308'
                                    }}>
                                        {p.status === 'verified' ? <CheckCircle size={12} /> : p.status === 'rejected' ? <Ban size={12} /> : <Clock size={12} />}
                                        {p.status.toUpperCase()}
                                    </span>
                                </td>
                                <td style={{ padding: '15px 20px', fontSize: '13px', color: '#94a3b8' }}>
                                    {new Date(p.created_at).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button onClick={() => openModal(p, 'view')} style={{ background: 'rgba(59, 130, 246, 0.1)', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: '8px', borderRadius: '6px' }} title="View Details"><Eye size={18} /></button>
                                        <button onClick={() => openModal(p, 'edit')} style={{ background: 'rgba(245, 158, 11, 0.1)', border: 'none', color: '#f59e0b', cursor: 'pointer', padding: '8px', borderRadius: '6px' }} title="Edit Record"><Edit2 size={18} /></button>
                                        <button onClick={() => openModal(p, 'delete')} style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px', borderRadius: '6px' }} title="Delete Record"><Trash2 size={18} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modals */}
            {modalType && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(5px)' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: modalType === 'view' ? '800px' : '500px', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {modalType === 'view' && <><Eye size={20} color="#3b82f6" /> Payment Details</>}
                                {modalType === 'edit' && <><Edit2 size={20} color="#f59e0b" /> Edit Transaction</>}
                                {modalType === 'delete' && <><Trash2 size={20} color="#ef4444" /> Confirm Deletion</>}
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
                                    {modalType === 'view' && (
                                        <div style={{ display: 'grid', gridTemplateColumns: selectedPayment.file_name ? '1.2fr 1fr' : '1fr', gap: '30px' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                                    <div style={{ padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                                        <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '5px', textTransform: 'uppercase' }}>Amount</label>
                                                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--primary)' }}>R {selectedPayment.amount}</div>
                                                    </div>
                                                    <div style={{ padding: '15px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                                        <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '5px', textTransform: 'uppercase' }}>Status</label>
                                                        <div style={{
                                                            display: 'inline-flex', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold',
                                                            background: selectedPayment.status === 'verified' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                                                            color: selectedPayment.status === 'verified' ? '#10b981' : '#eab308'
                                                        }}>
                                                            {selectedPayment.status.toUpperCase()}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={18} color="#94a3b8" /></div>
                                                        <div>
                                                            <div style={{ fontSize: '12px', color: '#64748b' }}>Customer</div>
                                                            <div style={{ fontWeight: '500' }}>{selectedPayment.contact_name}</div>
                                                        </div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Hash size={18} color="#94a3b8" /></div>
                                                        <div>
                                                            <div style={{ fontSize: '12px', color: '#64748b' }}>Reference</div>
                                                            <div style={{ fontWeight: '500' }}>{selectedPayment.reference_number || 'N/A'}</div>
                                                        </div>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Calendar size={18} color="#94a3b8" /></div>
                                                        <div>
                                                            <div style={{ fontSize: '12px', color: '#64748b' }}>Transaction Date</div>
                                                            <div style={{ fontWeight: '500' }}>{new Date(selectedPayment.payment_date || selectedPayment.created_at).toLocaleString()}</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                                                    <label style={{ fontSize: '11px', color: '#64748b', display: 'block', marginBottom: '8px', textTransform: 'uppercase' }}>Message Context</label>
                                                    <div style={{ padding: '15px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px', fontSize: '14px', fontStyle: 'italic', color: '#cbd5e1', lineHeight: '1.5' }}>
                                                        "{selectedPayment.message_body || 'No message body available.'}"
                                                    </div>
                                                </div>
                                            </div>

                                            {selectedPayment.file_name && (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                                    <label style={{ fontSize: '11px', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Proof of Payment</label>

                                                    {selectedPayment.mimetype?.includes('image') ? (
                                                        <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)', position: 'relative' }}>
                                                            <img
                                                                src={`http://localhost:5000/uploads/${selectedPayment.file_name}`}
                                                                alt="Payment Proof"
                                                                style={{ width: '100%', display: 'block', minHeight: '300px', objectFit: 'contain', background: '#000' }}
                                                            />
                                                            <a
                                                                href={`http://localhost:5000/uploads/${selectedPayment.file_name}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ position: 'absolute', bottom: '15px', right: '15px', padding: '10px', background: 'var(--primary)', color: 'white', borderRadius: '50%', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                                                            ><Download size={18} /></a>
                                                        </div>
                                                    ) : (
                                                        <div style={{ padding: '40px', borderRadius: '12px', border: '1px dashed var(--border)', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
                                                            <FileText size={48} color="#64748b" style={{ marginBottom: '15px' }} />
                                                            <p style={{ marginBottom: '20px' }}>Attachment Document</p>
                                                            <a
                                                                href={`http://localhost:5000/uploads/${selectedPayment.file_name}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="btn-primary"
                                                                style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
                                                            >
                                                                <Download size={18} /> Download Receipt
                                                            </a>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {modalType === 'edit' && (
                                        <form onSubmit={handleUpdatePayment}>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Amount (R)</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={editData.amount}
                                                        onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Status</label>
                                                    <select
                                                        value={editData.status}
                                                        onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                                                        style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                                    >
                                                        <option value="pending">PENDING</option>
                                                        <option value="verified">VERIFIED</option>
                                                        <option value="rejected">REJECTED</option>
                                                    </select>
                                                </div>
                                            </div>
                                            <div style={{ marginBottom: '20px' }}>
                                                <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Reference Number</label>
                                                <input
                                                    type="text"
                                                    value={editData.reference_number}
                                                    onChange={(e) => setEditData({ ...editData, reference_number: e.target.value })}
                                                    placeholder="e.g. TRX998811"
                                                />
                                            </div>
                                            <div style={{ marginBottom: '30px' }}>
                                                <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Reason for Change (Audit Log)</label>
                                                <textarea
                                                    value={editData.reason}
                                                    onChange={(e) => setEditData({ ...editData, reason: e.target.value })}
                                                    placeholder="Describe why you are updating this record..."
                                                    style={{ width: '100%', minHeight: '80px', padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '8px', color: 'white' }}
                                                    required
                                                />
                                            </div>
                                            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>Save Payment Updates</button>
                                        </form>
                                    )}

                                    {modalType === 'delete' && (
                                        <form onSubmit={handleDeletePayment} style={{ textAlign: 'center' }}>
                                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                                                <AlertTriangle size={40} color="#ef4444" />
                                            </div>
                                            <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Delete Transaction Record?</h3>
                                            <p style={{ marginBottom: '25px', color: '#94a3b8', lineHeight: '1.6' }}>This will permanently remove the record for <strong>R {selectedPayment.amount}</strong>. This action is tracked in the audit logs.</p>

                                            <div style={{ textAlign: 'left', marginBottom: '25px' }}>
                                                <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Reason for Deletion</label>
                                                <input
                                                    type="text"
                                                    value={deleteReason}
                                                    onChange={(e) => setDeleteReason(e.target.value)}
                                                    placeholder="e.g. Duplicate entry, incorrect parsing..."
                                                    required
                                                />
                                            </div>

                                            <div style={{ display: 'flex', gap: '15px' }}>
                                                <button type="button" onClick={closeModal} style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', padding: '14px', borderRadius: '10px', cursor: 'pointer', fontWeight: '500' }}>Cancel</button>
                                                <button type="submit" style={{ flex: 1, background: '#ef4444', border: 'none', color: 'white', padding: '14px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>Delete Permanently</button>
                                            </div>
                                        </form>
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

export default Payments;
