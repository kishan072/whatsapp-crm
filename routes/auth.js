const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const SalesRep = require('../models/SalesRep');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

        const exists = await SalesRep.findOne({ email });
        if (exists) return res.status(400).json({ error: 'Email already registered' });

        const passwordHash = await bcrypt.hash(password, 10);
        const rep = await SalesRep.create({ name, email, passwordHash, role: role || 'sales' });

        res.status(201).json({ token: generateToken(rep._id), user: { id: rep._id, name: rep.name, email: rep.email, role: rep.role } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const cleanEmail = email?.trim().toLowerCase();
        
        console.log(`[AUTH] Attempt: "${cleanEmail}" / "${password}"`);
        
        // ✨ Demo Fallback (Prioritized & Typo-Tolerant)
        const isDemo = 
            ((cleanEmail === 'kishanshetty72@gmail.com' || cleanEmail === 'kishansshetty72@gmail.com') && password === 'shetty5414') ||
            (cleanEmail === 'admin@sgb.com' && password === 'admin123');
        
        if (isDemo) {
            console.log(`✅ Demo login successful: ${cleanEmail}`);
            return res.json({ 
                token: generateToken('demo_admin_id'), 
                user: { id: 'demo_admin_id', name: 'Admin User', email: cleanEmail, role: 'admin' } 
            });
        }

        // Only try DB if not demo
        console.log('[AUTH] Checking database...');
        let rep;
        try {
            rep = await SalesRep.findOne({ email: cleanEmail });
        } catch (dbErr) {
            console.error('[DB AUTH ERROR]', dbErr.message);
            return res.status(500).json({ error: 'Database disconnected. Please use the exact credentials for Demo Mode.' });
        }

        if (!rep) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, rep.passwordHash);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        res.json({ token: generateToken(rep._id), user: { id: rep._id, name: rep.name, email: rep.email, role: rep.role } });
    } catch (err) {
        console.error('[AUTH CRITICAL ERROR]', err.message);
        res.status(500).json({ error: 'Authentication service error. Please ensure your credentials match exactly.' });
    }
});

module.exports = router;
