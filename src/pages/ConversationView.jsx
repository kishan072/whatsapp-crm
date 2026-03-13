import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

const PILL = {
    'New Lead':             'pill-new',
    'Contacted':            'pill-contacted',
    'Follow-up Scheduled': 'pill-followup',
    'Interested':           'pill-interested',
    'Negotiation':          'pill-nego',
    'Converted':            'pill-converted',
    'Lost':                 'pill-lost',
};

const CALL_STATUSES = ['None', 'Received', 'Not Received', 'Switched Off', 'Busy', 'Not Reachable', 'Not interested', 'Booked', 'WhatsApp'];
const STATUSES = ['New Lead', 'Contacted', 'Follow-up Scheduled', 'Interested', 'Negotiation', 'Converted', 'Lost'];

const ConversationView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [lead, setLead] = useState(null);
    const [messages, setMessages] = useState([]);
    const [replyText, setReplyText] = useState('');
    const [note, setNote] = useState('');
    const [sending, setSending] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [updatingCall, setUpdatingCall] = useState(false);
    const [loading, setLoading] = useState(true);
    const msgEnd = useRef(null);

    const load = () =>
        api.get(`/api/leads/${id}`)
            .then(res => { setLead(res.data.lead); setMessages(res.data.messages); })
            .catch(console.error)
            .finally(() => setLoading(false));

    useEffect(() => { load(); }, [id]);
    useEffect(() => { msgEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const sendReply = async () => {
        if (!replyText.trim()) return;
        setSending(true);
        try {
            await api.post('/api/messages/reply', {
                phoneNumber: lead.phoneNumber,
                messageText: replyText,
                leadId: lead._id
            });
            setReplyText('');
            await load();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to send reply');
        } finally { setSending(false); }
    };

    const updateStatus = async (status) => {
        setUpdatingStatus(true);
        try {
            const res = await api.patch(`/api/leads/${id}/status`, { status });
            setLead(res.data);
            if (status === 'Converted') alert('🎉 Lead converted! WhatsApp confirmation sent to customer.');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to update status');
        } finally { setUpdatingStatus(false); }
    };

    const updateCallStatus = async (callStatus) => {
        setUpdatingCall(true);
        try {
            const res = await api.patch(`/api/leads/${id}/status`, { callStatus }); // Backend patch handles both
            setLead(res.data);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to update call status');
        } finally { setUpdatingCall(false); }
    };

    const addNote = async () => {
        if (!note.trim()) return;
        await api.post(`/api/leads/${id}/notes`, { text: note });
        setNote('');
        await load();
    };

    if (loading) return <div className="page"><div className="loading"><div className="spinner" /> Loading…</div></div>;
    if (!lead) return <div className="page"><div className="empty">Lead not found.</div></div>;

    return (
        <div className="page animate-up" style={{ display: 'flex', gap: '1.25rem', height: 'calc(100vh - 2rem)' }}>
            {/* Chat panel */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                {/* Header */}
                <div className="card" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button className="btn btn-ghost" style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }} onClick={() => navigate(-1)}>← Back</button>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700 }}>{lead.customerName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📱 {lead.phoneNumber}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {lead.callStatus && lead.callStatus !== 'None' && (
                            <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                📞 {lead.callStatus}
                            </span>
                        )}
                        <span className={`pill ${PILL[lead.status] || 'pill-new'}`}>{lead.status}</span>
                    </div>
                </div>

                {/* Messages */}
                <div className="card" style={{ flex: 1, overflowY: 'auto', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem' }}>
                    {messages.length === 0
                        ? <div className="empty">No messages yet.</div>
                        : messages.map(m => (
                            <div key={m._id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.direction === 'outbound' ? 'flex-end' : 'flex-start' }}>
                                <div className={`bubble ${m.direction === 'outbound' ? 'bubble-out' : 'bubble-in'}`}>
                                    {m.messageText}
                                </div>
                                <div className="bubble-time">
                                    {m.direction === 'outbound' ? '✅ You · ' : '📱 Customer · '}
                                    {new Date(m.timestamp).toLocaleTimeString()}
                                </div>
                            </div>
                        ))
                    }
                    <div ref={msgEnd} />
                </div>

                {/* Reply box */}
                <div className="card" style={{ display: 'flex', gap: '0.6rem', padding: '0.75rem' }}>
                    <textarea
                        className="input"
                        style={{ resize: 'none', minHeight: '56px', flex: 1 }}
                        placeholder="Type your reply…"
                        value={replyText}
                        onChange={e => setReplyText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                    />
                    <button className="btn btn-primary" onClick={sendReply} disabled={sending || !replyText.trim()}>
                        {sending ? '⏳' : '📤 Send'}
                    </button>
                </div>
            </div>

            {/* Right panel: lead info + actions */}
            <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto' }}>
                {/* Lead info */}
                <div className="card">
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Lead Info</div>
                    <InfoRow label="Source" value={`📱 ${lead.leadSource}`} />
                    <InfoRow label="Assigned To" value={lead.assignedSalesRep?.name || 'Unassigned'} />
                    <InfoRow label="Status" value={lead.status} />
                    <InfoRow label="Call Status" value={lead.callStatus || 'None'} />
                    <InfoRow label="Created" value={new Date(lead.createdAt).toLocaleDateString()} />
                </div>

                {/* Status Update */}
                <div className="card">
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Update Stage</div>
                    <select
                        className="input"
                        value={lead.status}
                        onChange={e => updateStatus(e.target.value)}
                        disabled={updatingStatus}
                        style={{ marginBottom: '1rem' }}
                    >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>

                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Update Call Status</div>
                    <select
                        className="input"
                        value={lead.callStatus || 'None'}
                        onChange={e => updateCallStatus(e.target.value)}
                        disabled={updatingCall}
                    >
                        {CALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>

                {/* Notes */}
                <div className="card" style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Follow-up Notes</div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        <input className="input" placeholder="Add a note…" value={note} onChange={e => setNote(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addNote()} />
                        <button className="btn btn-primary" onClick={addNote} style={{ padding: '0.5rem 0.8rem' }}>+</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', overflowY: 'auto', maxHeight: '200px' }}>
                        {(lead.notes || []).length === 0
                            ? <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No notes yet.</div>
                            : [...lead.notes].reverse().map((n, i) => (
                                <div key={i} className="note-item">
                                    <div>{n.text}</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>{new Date(n.createdAt).toLocaleString()}</div>
                                </div>
                            ))
                        }
                    </div>
                </div>
                {/* NEW SECTIONS: Customer Details, Product Interest, Sales Status, Order */}
                {lead.status !== 'New Lead' && lead.status !== 'Contacted' && lead.status !== 'Follow-up Scheduled' && (
                    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        
                        {/* SECTION 5 */}
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>SECTION 5 — Customer Details</div>
                        <input className="input" placeholder="Farmer Name *" value={lead.farmerDetails?.farmerName || ''} onChange={e => {
                            const newLead = {...lead}; newLead.farmerDetails.farmerName = e.target.value; setLead(newLead);
                        }} />
                        <input className="input" placeholder="Village / Taluk *" value={lead.farmerDetails?.villageTaluk || ''} onChange={e => {
                            const newLead = {...lead}; newLead.farmerDetails.villageTaluk = e.target.value; setLead(newLead);
                        }} />
                        <input className="input" placeholder="State *" value={lead.farmerDetails?.state || ''} onChange={e => {
                            const newLead = {...lead}; newLead.farmerDetails.state = e.target.value; setLead(newLead);
                        }} />

                        <hr style={{ borderColor: 'var(--border)', margin: '0.5rem 0' }} />

                        {/* SECTION 6 */}
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>SECTION 6 — Product Interest</div>
                        <select 
                            className="input" 
                            multiple 
                            style={{ minHeight: '120px' }} 
                            value={lead.productInterest || []}
                            onChange={e => {
                                const selected = Array.from(e.target.selectedOptions, option => option.value);
                                setLead({...lead, productInterest: selected});
                            }}
                        >
                            {['Brush Cutter Machine', 'Side pack Brush Cutter Trolley', 'Trolley With Machine', 'Dumper', 'Wheel barrow', 'Blade protector', 'Back Pack Brush cutter Trolley', 'Assessories', 'Other Product'].map(p => (
                                <option key={p} value={p}>{p}</option>
                            ))}
                        </select>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Hold Ctrl/Cmd to select multiple</div>

                        <hr style={{ borderColor: 'var(--border)', margin: '0.5rem 0' }} />

                        {/* SECTION 7 */}
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>SECTION 7 — Sales Status</div>
                        <select 
                            className="input" 
                            value={lead.salesStatus || ''}
                            onChange={e => setLead({...lead, salesStatus: e.target.value})}
                        >
                            <option value="">Select Sales Status...</option>
                            {['Ordered', 'Hot/very intrested', 'Mild/ later', 'Cold/not intrested', 'Old Purchased', 'Dealer'].map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>

                        <hr style={{ borderColor: 'var(--border)', margin: '0.5rem 0' }} />

                        {/* SECTION 8 */}
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>SECTION 8 — Order Booked</div>
                        
                        {(lead.orderBooked?.products || []).map((p, idx) => (
                            <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <select 
                                    className="input" 
                                    style={{ flex: 1 }}
                                    value={p.productName || ''}
                                    onChange={e => {
                                        const newLead = {...lead}; 
                                        newLead.orderBooked.products[idx].productName = e.target.value; 
                                        setLead(newLead);
                                    }}
                                >
                                    <option value="">Select Product...</option>
                                    {['side pack Trolley', 'Back Pack trolley', 'Trolley with Machine', 'Dumper', 'Wheel barrow', 'Blade protector', 'Brush cutter'].map(op => (
                                        <option key={op} value={op}>{op}</option>
                                    ))}
                                </select>
                                <input 
                                    type="number" 
                                    className="input" 
                                    placeholder="Amount *" 
                                    style={{ width: '80px' }}
                                    value={p.amount || ''}
                                    onChange={e => {
                                        const newLead = {...lead}; 
                                        newLead.orderBooked.products[idx].amount = Number(e.target.value); 
                                        setLead(newLead);
                                    }}
                                />
                                <button className="btn btn-ghost" style={{ padding: '0 0.5rem', color: '#ff4444' }} onClick={() => {
                                    const newLead = {...lead};
                                    newLead.orderBooked.products.splice(idx, 1);
                                    setLead(newLead);
                                }}>✕</button>
                            </div>
                        ))}
                        
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                            <button className="btn btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => {
                                const newLead = {...lead};
                                if (!newLead.orderBooked) newLead.orderBooked = { products: [], totalAmount: 0 };
                                newLead.orderBooked.products.push({ productName: '', amount: 0 });
                                setLead(newLead);
                            }}>+ Add Product</button>
                            <button 
                                className="btn btn-primary" 
                                style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}
                                onClick={async () => {
                                    try {
                                        await api.patch(`/api/leads/${id}/details`, {
                                            farmerDetails: lead.farmerDetails,
                                            productInterest: lead.productInterest,
                                            salesStatus: lead.salesStatus,
                                            orderBooked: lead.orderBooked
                                        });
                                        alert('✅ Lead Details Saved!');
                                    } catch (err) {
                                        alert(err.response?.data?.error || 'Failed to save details');
                                    }
                                }}
                            >💾 Save Details</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
const InfoRow = ({ label, value }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.35rem 0', borderBottom: '1px solid var(--border)' }}>
        <span style={{ color: 'var(--text-muted)' }}>{label}</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
);

export default ConversationView;
