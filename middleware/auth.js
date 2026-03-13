const jwt = require('jsonwebtoken');
const SalesRep = require('../models/SalesRep');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ error: 'Not authorized, no token' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // ✨ Demo Fallback
        if (decoded.id === 'demo_admin_id') {
            req.user = { _id: 'demo_admin_id', name: 'Kishan Shetty', email: 'kishanshetty72@gmail.com', role: 'admin' };
            return next();
        }

        req.user = await SalesRep.findById(decoded.id).select('-passwordHash');
        if (!req.user) return res.status(401).json({ error: 'User not found' });
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token invalid' });
    }
};

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') return next();
    return res.status(403).json({ error: 'Admin access required' });
};

module.exports = { protect, adminOnly };
