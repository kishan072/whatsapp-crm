import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const SalesRepPanel = () => {
    const [reps, setReps] = useState([]);
    const [selected, setSelected] = useState(null);
    const [repLeads, setRepLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        api.get('/api/salesreps')
            .then(res => setReps(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const loadRepLeads = (rep) => {
        setSelected(rep);
        api.get(`/api/salesreps/${rep._id}/leads`)
            .then(res => setRepLeads(res.data))
            .catch(console.error);
    };

    const PILL = {
        'New Lead':             'pill-new',
        'Contacted':            'pill-contacted',
        'Follow-up Scheduled': 'pill-followup',
        'Interested':           'pill-interested',
        'Negotiation':          'pill-nego',
        'Converted':            'pill-converted',
        'Lost':                 'pill-lost',
    };

    return (
        <div className="page animate-up">
            <div className="topbar" style={{ marginLeft: '-1.75rem', marginRight: '-1.75rem', marginTop: '-1.75rem', marginBottom: '1.5rem', padding: '1rem 1.75rem' }}>
                <h1>👤 Sales Representatives</h1>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{reps.length} reps</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selected ? '340px 1fr' : '1fr', gap: '1.25rem' }}>
                {/* Rep List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {loading ? (
                        <div className="loading"><div className="spinner" /> Loading…</div>
                    ) : reps.map(rep => (
                        <div
                            key={rep._id}
                            className="rep-card"
                            style={{
                                cursor: 'pointer',
                                border: selected?._id === rep._id ? '1px solid var(--brand)' : '1px solid var(--border)',
                                transition: 'border 0.18s'
                            }}
                            onClick={() => loadRepLeads(rep)}
                        >
                            <div className="rep-avatar">{rep.name.charAt(0)}</div>
                            <div className="rep-info">
                                <div className="rep-name">{rep.name}</div>
                                <div className="rep-email">{rep.email}</div>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2, textTransform: 'capitalize' }}>
                                    {rep.role}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div className="rep-count">{rep.activeLeadCount} active</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Rep Leads */}
                {selected && (
                    <div className="card animate-up">
                        <div className="section-header" style={{ marginBottom: '1rem' }}>
                            <h3 className="section-title">Leads assigned to {selected.name}</h3>
                            <button className="btn btn-ghost" style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem' }} onClick={() => setSelected(null)}>✕ Close</button>
                        </div>
                        {repLeads.length === 0 ? (
                            <div className="empty">No leads assigned yet.</div>
                        ) : (
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Customer</th>
                                            <th>Phone</th>
                                            <th>Status</th>
                                            <th>Last Message</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {repLeads.map(lead => (
                                            <tr key={lead._id} onClick={() => navigate(`/conversations/${lead._id}`)}>
                                                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lead.customerName}</td>
                                                <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{lead.phoneNumber}</td>
                                                <td><span className={`pill ${PILL[lead.status] || 'pill-new'}`}>{lead.status}</span></td>
                                                <td style={{ fontSize: '0.78rem' }}>{new Date(lead.lastMessageAt).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesRepPanel;
