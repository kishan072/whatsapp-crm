import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LeadList from './pages/LeadList';
import ConversationView from './pages/ConversationView';
import PendingConversations from './pages/PendingConversations';
import SalesRepPanel from './pages/SalesRepPanel';

const Guard = ({ children }) => {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<Guard><Layout /></Guard>}>
                        <Route index element={<Navigate to="/dashboard" replace />} />
                        <Route path="dashboard"     element={<Dashboard />} />
                        <Route path="leads"         element={<LeadList />} />
                        <Route path="pending"       element={<PendingConversations />} />
                        <Route path="conversations" element={<LeadList />} />
                        <Route path="conversations/:id" element={<ConversationView />} />
                        <Route path="sales-reps"    element={<SalesRepPanel />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
