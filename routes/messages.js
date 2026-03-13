const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Lead = require('../models/Lead');
const { protect } = require('../middleware/auth');
const twilio = require('twilio');

// GET /api/messages/:phoneNumber — conversation history for a phone number
router.get('/:phoneNumber', protect, async (req, res) => {
    try {
        const messages = await Message.find({ phoneNumber: req.params.phoneNumber }).sort({ timestamp: 1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/messages/reply — sales rep sends WhatsApp reply
router.post('/reply', protect, async (req, res) => {
    try {
        const { phoneNumber, messageText, leadId } = req.body;
        if (!phoneNumber || !messageText) return res.status(400).json({ error: 'phoneNumber and messageText required' });

        let msg = { sid: 'demo_sid_' + Date.now() };

        // Send via Twilio (Skip or fallback in Demo Mode)
        try {
            const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
            msg = await client.messages.create({
                from: process.env.TWILIO_WHATSAPP_NUMBER,
                to: `whatsapp:${phoneNumber}`,
                body: messageText
            });
        } catch (twErr) {
            console.warn('⚠️ Twilio error (continuing in simulated mode):', twErr.message);
        }

        // Store outbound message
        const saved = await Message.create({
            phoneNumber,
            messageText,
            direction: 'outbound',
            timestamp: new Date(),
            leadId: leadId || null
        }).catch(err => {
            console.warn('⚠️ DB save error (continuing in demo mode)');
            const mockMsg = { _id: 'demo_msg_' + Date.now(), phoneNumber, messageText, direction: 'outbound', timestamp: new Date() };
            
            // Push to shared global demo session (if accessible via require hack or similar)
            // For now, let's use the property we set on the router if possible, or assume it's shared memory
            const leadsRouter = require('./leads');
            if (leadsRouter.demoMessages && leadId) {
                if (!leadsRouter.demoMessages[leadId]) leadsRouter.demoMessages[leadId] = [];
                leadsRouter.demoMessages[leadId].push(mockMsg);
            }
            
            return mockMsg;
        });

        // Update the lead's lastRepliedAt so it leaves pending
        if (leadId) {
            await Lead.findByIdAndUpdate(leadId, { lastRepliedAt: new Date(), status: 'Contacted' }).catch(() => {});
        }

        res.json({ success: true, sid: msg.sid, message: saved });
    } catch (err) {
        console.error('[REPLY ERROR]', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
