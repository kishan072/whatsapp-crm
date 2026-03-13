const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
    customerName: { type: String, default: 'Unknown' },
    phoneNumber: { type: String, required: true, unique: true },
    leadSource: { type: String, default: 'WhatsApp' },
    status: {
        type: String,
        enum: ['New Lead', 'Contacted', 'Follow-up Scheduled', 'Interested', 'Negotiation', 'Converted', 'Lost'],
        default: 'New Lead'
    },
    callStatus: {
        type: String,
        enum: ['None', 'Received', 'Not Received', 'Switched Off', 'Busy', 'Not Reachable', 'Not interested', 'Booked', 'WhatsApp'],
        default: 'None'
    },
    assignedSalesRep: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesRep', default: null },
    notes: [{ text: String, createdAt: { type: Date, default: Date.now } }],
    lastMessageAt: { type: Date, default: Date.now },
    lastRepliedAt: { type: Date, default: null }, // time sales rep last replied
    createdAt: { type: Date, default: Date.now },
    
    // NEW SECTION FIELDS
    farmerDetails: {
        farmerName: { type: String, default: '' },
        villageTaluk: { type: String, default: '' },
        state: { type: String, default: '' }
    },
    productInterest: [{ 
        type: String, 
        enum: ['Brush Cutter Machine', 'Side pack Brush Cutter Trolley', 'Trolley With Machine', 'Dumper', 'Wheel barrow', 'Blade protector', 'Back Pack Brush cutter Trolley', 'Assessories', 'Other Product']
    }],
    salesStatus: { 
        type: String, 
        enum: ['Ordered', 'Hot/very intrested', 'Mild/ later', 'Cold/not intrested', 'Old Purchased', 'Dealer', ''] ,
        default: ''
    },
    orderBooked: {
        products: [{
            productName: { type: String },
            amount: { type: Number, default: 0 }
        }],
        totalAmount: { type: Number, default: 0 }
    }
});

module.exports = mongoose.model('Lead', leadSchema);
