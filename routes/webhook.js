const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Message = require('../models/Message');
const { detectIntent } = require('../utils/keywordDetector');
const { assignLeadToRep } = require('../utils/leadAssignment');

// POST /webhook/whatsapp
// Handles both Twilio (form-encoded) and Meta Cloud API (JSON) payloads
router.post('/', express.urlencoded({ extended: false }), async (req, res) => {
    try {
        // Support Twilio (form body) and JSON (Meta / testing)
        const from = req.body.From || req.body.from || '';
        const body = req.body.Body || req.body.body || req.body.message || '';
        const phoneNumber = from.replace('whatsapp:', '').trim();
        const messageText = body.trim();

        if (!phoneNumber || !messageText) {
            return res.status(400).send('Missing phone or message');
        }

        const timestamp = new Date();

        // ── LOGGING ─────────────────────────────────────────────────────────
        console.log(`\n📩 New WhatsApp Message Received`);
        console.log(`   Customer : ${phoneNumber}`);
        console.log(`   Message  : ${messageText}`);
        console.log(`   Time     : ${timestamp.toLocaleTimeString()}\n`);

        // ── FIND OR CREATE LEAD ─────────────────────────────────────────────
        let lead = await Lead.findOne({ phoneNumber });
        let isNewLead = false;

        if (!lead) {
            // Create a new lead
            lead = await Lead.create({
                phoneNumber,
                customerName: `Customer (${phoneNumber.slice(-4)})`,
                leadSource: 'WhatsApp',
                status: 'New Lead',
                lastMessageAt: timestamp
            });
            isNewLead = true;
            console.log(`[LEAD CREATED] ${lead._id} for ${phoneNumber}`);
        } else {
            // Update last message timestamp
            lead.lastMessageAt = timestamp;
            await lead.save();
        }

        // ── STORE MESSAGE ───────────────────────────────────────────────────
        await Message.create({
            phoneNumber,
            messageText,
            direction: 'inbound',
            timestamp,
            leadId: lead._id
        });

        // ── KEYWORD DETECTION ───────────────────────────────────────────────
        const hasIntent = detectIntent(messageText);
        if (hasIntent && lead.status === 'New Lead') {
            lead.status = 'Interested';
            await lead.save();
            console.log(`[INTENT] Keyword detected → Lead ${lead._id} → "Interested"`);
        }

        // ── AUTO ASSIGN ─────────────────────────────────────────────────────
        if (isNewLead) {
            await assignLeadToRep(lead._id);
        }

        // Respond with Twilio-compatible TwiML (empty = no reply)
        res.set('Content-Type', 'text/xml');
        res.send('<Response></Response>');
    } catch (err) {
        console.error('[WEBHOOK ERROR]', err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
