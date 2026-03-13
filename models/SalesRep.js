const mongoose = require('mongoose');

const salesRepSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'sales'], default: 'sales' },
    activeLeadCount: { type: Number, default: 0 }
});

module.exports = mongoose.model('SalesRep', salesRepSchema);
