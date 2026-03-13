const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    phoneNumber: { type: String, required: true },
    messageText: { type: String, required: true },
    direction: { type: String, enum: ['inbound', 'outbound'], default: 'inbound' },
    timestamp: { type: Date, default: Date.now },
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
    read: { type: Boolean, default: false }
});

module.exports = mongoose.model('Message', messageSchema);
