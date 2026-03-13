import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

import { PieChart, Pie, Sector, Cell, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';

const STATUS_COLORS = {
    'New Lead':              { bar: '#60a5fa', pill: 'pill-new' },
    'Contacted':             { bar: '#a78bfa', pill: 'pill-contacted' },
    'Follow-up Scheduled':  { bar: '#fb923c', pill: 'pill-followup' },
    'Interested':            { bar: '#34d399', pill: 'pill-interested' },
    'Negotiation':           { bar: '#fbbf24', pill: 'pill-nego' },
    'Converted':             { bar: '#25D366', pill: 'pill-converted' },
    'Lost':                  { bar: '#f87171', pill: 'pill-lost' },
};

const STAGES = Object.keys(STATUS_COLORS);
const PIE_COLORS = ['#34d399', '#60a5fa', '#a78bfa', '#fb923c', '#f472b6', '#38bdf8', '#fbbf24', '#f87171', '#c084fc'];

const renderActiveShape = (props) => {
    const RADIAN = Math.PI / 180;
    const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value, name } = props;
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 10) * cos;
    const sy = cy + (outerRadius + 10) * sin;
    const mx = cx + (outerRadius + 15) * cos;
    const my = cy + (outerRadius + 15) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 22;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';
  
    return (
      <g>
        <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill} style={{ fontWeight: 600, fontSize: '0.9rem' }}>
          {payload?._id || payload?.name}
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 8}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 10}
          outerRadius={outerRadius + 14}
          fill={fill}
        />
        <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
        <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
        <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="var(--text-primary)" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
            {`${payload?.currency ? '₹' : ''}${value.toLocaleString()}`}
        </text>
        <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="var(--text-muted)" style={{ fontSize: '0.75rem' }}>
          {`(Rate ${(percent * 100).toFixed(1)}%)`}
        </text>
      </g>
    );
};

const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-RADIAN * midAngle);
    const y = cy + radius * Math.sin(-RADIAN * midAngle);
  
    if (percent < 0.05) return null; // Don't show label for very small slices

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" style={{ fontSize: '0.75rem', fontWeight: 600, pointerEvents: 'none' }}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
};

const InteractivePieChart = ({ data, nameKey, dataKey, colors, isCurrency }) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const mappedData = data.map(item => ({ ...item, currency: isCurrency }));

    const onPieClick = (_, index) => {
        setActiveIndex(index);
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    activeIndex={activeIndex}
                    activeShape={renderActiveShape}
                    data={mappedData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    dataKey={dataKey}
                    nameKey={nameKey}
                    onClick={onPieClick}
                    onMouseEnter={onPieClick}
                    paddingAngle={3}
                    style={{ cursor: 'pointer' }}
                    labelLine={false}
                    label={renderCustomizedLabel}
                >
                    {mappedData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                </Pie>
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '0.7rem', paddingTop: '10px' }} />
            </PieChart>
        </ResponsiveContainer>
    );
};


const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([api.get('/api/stats'), api.get('/api/leads/pending')])
            .then(([statsRes, pendingRes]) => {
                setStats(statsRes.data);
                setPending(pendingRes.data.slice(0, 5));
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="page">
            <div className="loading"><div className="spinner" /> Loading dashboard…</div>
        </div>
    );

    const maxCount = Math.max(...STAGES.map(s => stats?.byStatus?.[s] || 0), 1);

    const leadStatusData = stats?.byStatus ? Object.entries(stats.byStatus).map(([status, count]) => ({ _id: status, count })) : [];

    return (
        <div className="page animate-up">
            {/* Topbar */}
            <div className="topbar" style={{ marginLeft: '-1.75rem', marginRight: '-1.75rem', marginTop: '-1.75rem', marginBottom: '1.5rem', padding: '1rem 1.75rem' }}>
                <h1>📊 Dashboard</h1>
                <div className="topbar-user">
                    <span style={{ color: 'var(--brand)', fontSize: '0.8rem' }}>●</span>
                    <span>Live</span>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="stat-grid">
                <div className="stat-card">
                    <div className="stat-label">Total Leads</div>
                    <div className="stat-value">{stats?.totalLeads || 0}</div>
                    <div className="stat-sub">All time</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Converted</div>
                    <div className="stat-value stat-accent">{stats?.converted || 0}</div>
                    <div className="stat-sub">Won deals</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Conversion Rate</div>
                    <div className="stat-value">{stats?.conversionRate || 0}<span style={{ fontSize: '1.1rem' }}>%</span></div>
                    <div className="stat-sub">Lead → Sale</div>
                </div>
                <div className="stat-card" style={{ borderLeft: '3px solid var(--brand)', cursor: 'pointer' }} onClick={() => navigate('/pending')}>
                    <div className="stat-label">Pending Replies</div>
                    <div className="stat-value" style={{ color: stats?.pending > 0 ? '#fb923c' : 'var(--text-primary)' }}>{stats?.pending || 0}</div>
                    <div className="stat-sub">Need response ↗</div>
                </div>
            </div>

            {/* DAILY ACTIVITY TRACKER */}
            <div className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
                <div className="section-header">
                    <h3 className="section-title">📅 Daily Activity (Last 7 Days)</h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Lead Generation vs Conversions</span>
                </div>
                <div style={{ height: 300, width: '100%', marginTop: '1rem' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={stats?.dailyActivityData || []}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                            barSize={32}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.06)" />
                            <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fontSize: '0.75rem', fill: 'var(--text-muted)' }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: '0.75rem', fill: 'var(--text-muted)' }} dx={-10} />
                            <RechartsTooltip 
                                cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', background: '#fff', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                            />
                            <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '20px' }} />
                            <Bar dataKey="newLeads" name="New Leads Added" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="converted" name="Deals Won" fill="#34d399" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* NEW PIE CHARTS GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                
                <div className="card" style={{ padding: '1.25rem' }}>
                    <div className="section-header">
                        <h3 className="section-title">📍 Geography (State)</h3>
                    </div>
                    <div style={{ height: 280 }}>
                        <InteractivePieChart data={stats?.stateData || []} nameKey="_id" dataKey="count" colors={['#f472b6', '#a78bfa', '#38bdf8', '#34d399', '#fbbf24', '#f87171', '#60a5fa']} />
                    </div>
                </div>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <div className="section-header">
                        <h3 className="section-title">📊 Lead Status</h3>
                    </div>
                    <div style={{ height: 280 }}>
                        <InteractivePieChart data={leadStatusData} nameKey="_id" dataKey="count" colors={PIE_COLORS.slice().reverse()} />
                    </div>
                </div>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <div className="section-header">
                        <h3 className="section-title">📦 Product Interest</h3>
                    </div>
                    <div style={{ height: 280 }}>
                        <InteractivePieChart data={stats?.productInterestData || []} nameKey="_id" dataKey="count" colors={PIE_COLORS} />
                    </div>
                </div>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <div className="section-header">
                        <h3 className="section-title">🔥 Sales Status</h3>
                    </div>
                    <div style={{ height: 280 }}>
                        <InteractivePieChart data={stats?.salesStatusData || []} nameKey="_id" dataKey="count" colors={[...PIE_COLORS].sort(() => Math.random() - 0.5)} />
                    </div>
                </div>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <div className="section-header">
                        <h3 className="section-title">🙋‍♂️ Sales Rep Performance</h3>
                    </div>
                    <div style={{ height: 280 }}>
                        <InteractivePieChart data={stats?.salesRepData || []} nameKey="_id" dataKey="count" colors={[ '#a78bfa', '#34d399', '#f472b6', '#60a5fa', '#fb923c', '#fbbf24']} />
                    </div>
                </div>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <div className="section-header">
                        <h3 className="section-title">💰 Order Revenue (Booked)</h3>
                    </div>
                    <div style={{ height: 280 }}>
                        <InteractivePieChart data={stats?.orderBookedData || []} nameKey="_id" dataKey="revenue" colors={['#38bdf8', '#c084fc', '#f87171', '#34d399']} isCurrency={true} />
                    </div>
                </div>

            </div>

            {/* Sales Funnel */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="section-header">
                    <h3 className="section-title">🎯 Sales Funnel</h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{stats?.totalLeads} total leads</span>
                </div>
                <div className="funnel-wrap">
                    {STAGES.map(stage => {
                        const count = stats?.byStatus?.[stage] || 0;
                        const pct = Math.round((count / maxCount) * 100);
                        const heightPx = Math.max(pct * 1.8, 8);
                        return (
                            <div className="funnel-stage" key={stage}>
                                <div className="funnel-count" style={{ color: STATUS_COLORS[stage].bar }}>{count}</div>
                                <div
                                    className="funnel-bar"
                                    style={{ height: `${heightPx}px`, background: STATUS_COLORS[stage].bar, opacity: 0.85 }}
                                />
                                <div className="funnel-label">{stage.replace('Follow-up Scheduled', 'Follow-up')}</div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Pending Conversations quick view */}
            <div className="card">
                <div className="section-header">
                    <h3 className="section-title">⏳ Awaiting Reply</h3>
                    <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem' }} onClick={() => navigate('/pending')}>
                        View all →
                    </button>
                </div>
                {pending.length === 0 ? (
                    <div className="empty">✅ All conversations replied! No pending messages.</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {pending.map(lead => (
                            <div
                                key={lead._id}
                                className="pending-card"
                                onClick={() => navigate(`/conversations/${lead._id}`)}
                            >
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{lead.customerName}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lead.phoneNumber}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span className={`pill ${STATUS_COLORS[lead.status]?.pill}`}>{lead.status}</span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        {new Date(lead.lastMessageAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))}

                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
