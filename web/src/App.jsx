import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Payments from './pages/Payments';
import Contacts from './pages/Contacts';
import Messages from './pages/Messages';
import Automation from './pages/Automation';
import Sidebar from './components/Sidebar';

function App() {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <Router>
            {!user ? (
                <Routes>
                    <Route path="/login" element={<Login setUser={setUser} />} />
                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            ) : (
                <div className="app-container">
                    <Sidebar logout={logout} />
                    <div className="main-content">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/messages" element={<Messages />} />
                            <Route path="/payments" element={<Payments />} />
                            <Route path="/contacts" element={<Contacts />} />
                            <Route path="/automation" element={<Automation />} />
                            <Route path="/login" element={<Navigate to="/" />} />
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </div>
                </div>
            )}
        </Router>
    );
}

export default App;
