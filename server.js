require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// ── DATABASE ──────────────────────────────────────────────────────────────────
connectDB();

// ── MIDDLEWARE ────────────────────────────────────────────────────────────────
app.use(cors({
    origin: [
        process.env.CLIENT_URL || 'http://localhost:5174',
        'http://localhost:5173',
        'http://127.0.0.1:5174',
        'http://127.0.0.1:5173',
    ],
    credentials: true
}));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
    if (req.path !== '/health') {
        console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
    }
    next();
});

// ── ROUTES ────────────────────────────────────────────────────────────────────
app.use('/webhook/whatsapp', require('./routes/webhook'));
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/leads',        require('./routes/leads'));
app.use('/api/messages',     require('./routes/messages'));
app.use('/api/salesreps',    require('./routes/salesreps'));
app.use('/api/stats',        require('./routes/stats'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// 404 handler
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// ── START ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 WhatsApp CRM Backend running on http://localhost:${PORT}`);
    console.log(`   Webhook : http://localhost:${PORT}/webhook/whatsapp`);
    console.log(`   API     : http://localhost:${PORT}/api\n`);
});
