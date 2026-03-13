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

const STATUSES = ['All', 'New Lead', 'Contacted', 'Follow-up Scheduled', 'Interested', 'Negotiation', 'Converted', 'Lost'];

const LeadList = () => {
    const [leads, setLeads] = useState([]);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const params = filter !== 'All' ? `?status=${encodeURIComponent(filter)}` : '';
        api.get(`/api/leads${params}`)
            .then(res => setLeads(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [filter]);

    const filtered = leads.filter(l =>
        l.customerName.toLowerCase().includes(search.toLowerCase()) ||
        l.phoneNumber.includes(search)
    );

    return (
        <div className="page animate-up">
            <div className="topbar" style={{ marginLeft: '-1.75rem', marginRight: '-1.75rem', marginTop: '-1.75rem', marginBottom: '1.5rem', padding: '1rem 1.75rem' }}>
                <h1>👥 All Leads</h1>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{filtered.length} leads</span>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                    className="input"
                    style={{ maxWidth: 240 }}
                    placeholder="🔍 Search name or phone…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {STATUSES.map(s => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`btn ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
                            style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card">
                {loading ? (
                    <div className="loading"><div className="spinner" /> Loading leads…</div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Phone</th>
                                    <th>Status</th>
                                    <th>Call Status</th>
                                    <th>Assigned Rep</th>
                                    <th>Source</th>
                                    <th>Last Message</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={6}><div className="empty">No leads found.</div></td></tr>
                                ) : filtered.map(lead => (
                                    <tr key={lead._id} onClick={() => navigate(`/conversations/${lead._id}`)}>
                                        <td>
                                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lead.customerName}</div>
                                        </td>
                                        <td style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>{lead.phoneNumber}</td>
                                        <td><span className={`pill ${PILL[lead.status] || 'pill-new'}`}>{lead.status}</span></td>
                                        <td>
                                            <span style={{ fontSize: '0.78rem', color: lead.callStatus === 'Booked' ? '#22c55e' : (lead.callStatus === 'Not interested' ? '#ef4444' : 'var(--text-secondary)') }}>
                                                {lead.callStatus || 'None'}
                                            </span>
                                        </td>
                                        <td>{lead.assignedSalesRep?.name || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                                        <td>
                                            <span style={{ fontSize: '0.78rem', color: 'var(--brand)' }}>📱 {lead.leadSource}</span>
                                        </td>
                                        <td style={{ fontSize: '0.78rem' }}>
                                            {new Date(lead.lastMessageAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeadList;
