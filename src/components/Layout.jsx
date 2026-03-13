import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
    { to: '/dashboard',       icon: '📊', label: 'Dashboard' },
    { to: '/pending',         icon: '⏳', label: 'Pending',  badge: true },
    { to: '/conversations',   icon: '💬', label: 'Conversations' },
    { to: '/sales-reps',      icon: '👤', label: 'Sales Reps' },
];

const Layout = ({ pendingCount = 0 }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <div className="app-shell">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="logo-icon">💬</div>
                    <h2>WhatsApp<span> CRM</span></h2>
                </div>
                <nav style={{ flex: 1 }}>
                    {NAV.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                        >
                            <span>{item.icon}</span>
                            <span style={{ flex: 1 }}>{item.label}</span>
                            {item.badge && pendingCount > 0 && (
                                <span className="nav-badge">{pendingCount}</span>
                            )}
                        </NavLink>
                    ))}
                </nav>
                <div className="sidebar-bottom">
                    <div className="nav-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, cursor: 'default' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.name}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role}</span>
                    </div>
                    <button className="nav-item btn-ghost" style={{ width: '100%', marginTop: 4 }} onClick={handleLogout}>
                        🚪 Sign Out
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="main">
                <Outlet />
            </div>
        </div>
    );
};

export default Layout;
