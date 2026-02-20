import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Wallet, Users, LogOut, MessageSquare, Zap } from 'lucide-react';

function Sidebar({ logout }) {
    const links = [
        { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: '/messages', icon: <MessageSquare size={20} />, label: 'Incoming Messages' },
        { to: '/payments', icon: <Wallet size={20} />, label: 'Payments' },
        { to: '/contacts', icon: <Users size={20} />, label: 'Contacts' },
        { to: '/automation', icon: <Zap size={20} />, label: 'Bot Automation' },
    ];

    return (
        <div className="sidebar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px', padding: '0 10px' }}>
                <MessageSquare className="text-primary" size={24} style={{ color: '#10b981' }} />
                <h3 style={{ fontSize: '18px', fontWeight: '700' }}>PayTracker</h3>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 15px',
                            borderRadius: '8px',
                            color: isActive ? '#f8fafc' : '#94a3b8',
                            background: isActive ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                            textDecoration: 'none',
                            fontWeight: isActive ? '600' : '400',
                            transition: 'all 0.2s ease'
                        })}
                    >
                        {link.icon}
                        {link.label}
                    </NavLink>
                ))}
            </nav>

            <button
                onClick={logout}
                style={{
                    marginTop: 'auto', // Pushes button to the bottom
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 15px',
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    color: '#ef4444',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    borderRadius: '8px'
                }}
                className="logout-btn"
            >
                <LogOut size={20} />
                Log Out
            </button>
        </div>
    );
}

export default Sidebar;
