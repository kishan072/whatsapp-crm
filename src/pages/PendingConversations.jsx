import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

const PendingConversations = () => {
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const load = () =>
        api.get('/api/leads/pending')
            .then(res => setPending(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));

    useEffect(() => { load(); }, []);

    return (
        <div className="page animate-up">
            <div className="topbar" style={{ marginLeft: '-1.75rem', marginRight: '-1.75rem', marginTop: '-1.75rem', marginBottom: '1.5rem', padding: '1rem 1.75rem' }}>
                <h1>⏳ Pending Conversations</h1>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {pending.length > 0 && (
                        <span style={{ background: 'rgba(251,146,60,0.15)', color: '#fb923c', fontSize: '0.78rem', fontWeight: 700, padding: '3px 10px', borderRadius: '999px' }}>
                            {pending.length} unanswered
                        </span>
                    )}
                    <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }} onClick={load}>↻ Refresh</button>
                </div>
            </div>

            <div style={{ marginBottom: '0.75rem', padding: '0.75rem 1rem', background: 'rgba(251,146,60,0.07)', border: '1px solid rgba(251,146,60,0.2)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: '#fb923c' }}>
                ⚠️ These leads have sent a message that has not been replied to yet. Click any lead to open the conversation and reply.
            </div>

            {loading ? (
                <div className="loading"><div className="spinner" /> Loading…</div>
            ) : pending.length === 0 ? (
                <div className="card">
                    <div className="empty" style={{ padding: '4rem' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
                        <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>All caught up!</div>
                        <div>No pending conversations right now.</div>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {pending.map(lead => {
                        const waitMins = Math.round((Date.now() - new Date(lead.lastMessageAt)) / 60000);
                        const urgent = waitMins > 30;
                        return (
                            <div
                                key={lead._id}
                                className="pending-card"
                                style={{ borderLeftColor: urgent ? '#f87171' : 'var(--brand)', cursor: 'pointer' }}
                                onClick={() => navigate(`/conversations/${lead._id}`)}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: 0 }}>
                                    {/* Avatar */}
                                    <div className="avatar" style={{ width: 40, height: 40, fontSize: '0.9rem', flexShrink: 0 }}>
                                        {lead.customerName.charAt(0).toUpperCase()}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{lead.customerName}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                            {lead.phoneNumber}
                                            {lead.farmerDetails?.state ? ` • 📍 ${lead.farmerDetails.state}` : ''}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <span className={`pill ${PILL[lead.status] || 'pill-new'}`}>{lead.status}</span>
                                        <div style={{ fontSize: '0.7rem', color: urgent ? '#f87171' : 'var(--text-muted)', marginTop: 3 }}>
                                            {urgent ? '🔴' : '🟡'} {waitMins < 60 ? `${waitMins}m ago` : waitMins < 1440 ? `${Math.round(waitMins / 60)}h ago` : new Date(lead.lastMessageAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                    </div>
                                    <div style={{ textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                        Rep: {lead.assignedSalesRep?.name || 'Unassigned'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default PendingConversations;

