const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Message = require('../models/Message');
const Order = require('../models/Order');
const SalesRep = require('../models/SalesRep');
const { protect } = require('../middleware/auth');
const twilio = require('twilio');

// GET /api/leads — list all leads, optional ?status=&rep=
router.get('/', protect, async (req, res) => {
    try {
        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.rep) filter.assignedSalesRep = req.query.rep;
        if (req.user.role !== 'admin' && req.user._id !== 'demo_admin_id') filter.assignedSalesRep = req.user._id;

        try {
            leads = await Lead.find(filter)
                .populate('assignedSalesRep', 'name email')
                .sort({ lastMessageAt: -1 });
        } catch (dbErr) {
            console.warn('⚠️ Leads DB error, providing Mock Data');
            const mockLeads = [
                // Amaresh (3)
                { _id: 'm1', customerName: 'Ramesh Sharma', phoneNumber: '+919876543210', status: 'Interested', callStatus: 'Received', leadSource: 'WhatsApp', lastMessageAt: new Date(), lastRepliedAt: new Date(Date.now() - 300000), assignedSalesRep: { name: 'Amaresh' }, createdAt: new Date(Date.now() - 86400000*2) },
                { _id: 'm7', customerName: 'Kushal Gowda', phoneNumber: '+919555544444', status: 'Lost', callStatus: 'Not interested', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 432000000), lastRepliedAt: new Date(Date.now() - 431000000), assignedSalesRep: { name: 'Amaresh' }, createdAt: new Date(Date.now() - 86400000*10) },
                { _id: 'm13', customerName: 'Kavita Hegde', phoneNumber: '+919880011223', status: 'Converted', callStatus: 'Booked', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 600000), lastRepliedAt: new Date(Date.now() - 1200000), assignedSalesRep: { name: 'Amaresh' }, createdAt: new Date(Date.now() - 86400000*3) },
                
                // Shaila (3)
                { _id: 'm2', customerName: 'Suresh Kumar', phoneNumber: '+919988776655', status: 'New Lead', callStatus: 'None', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 3600000), lastRepliedAt: null, assignedSalesRep: { name: 'Shaila' }, createdAt: new Date(Date.now() - 3600000*2) },
                { _id: 'm8', customerName: 'Priya Iyer', phoneNumber: '+919444433333', status: 'New Lead', callStatus: 'None', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 5000), lastRepliedAt: null, assignedSalesRep: { name: 'Shaila' }, createdAt: new Date() },
                { _id: 'm14', customerName: 'Sagar Nayak', phoneNumber: '+919870022334', status: 'New Lead', callStatus: 'Not Reachable', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 15000), lastRepliedAt: null, assignedSalesRep: { name: 'Shaila' }, createdAt: new Date() },
                
                // Mandara (3)
                { _id: 'm3', customerName: 'Anita Singh', phoneNumber: '+919123456789', status: 'Converted', callStatus: 'Booked', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 86400000), lastRepliedAt: new Date(Date.now() - 86000000), assignedSalesRep: { name: 'Mandara' }, createdAt: new Date(Date.now() - 86400000*7) },
                { _id: 'm9', customerName: 'Arjun Reddy', phoneNumber: '+919333322222', status: 'Interested', callStatus: 'Received', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 20000), lastRepliedAt: null, assignedSalesRep: { name: 'Mandara' }, createdAt: new Date(Date.now() - 3600000) },
                { _id: 'm15', customerName: 'Radha Murthy', phoneNumber: '+919860033445', status: 'Converted', callStatus: 'Booked', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 86400000*2), lastRepliedAt: new Date(Date.now() - 86400000*1.9), assignedSalesRep: { name: 'Mandara' }, createdAt: new Date(Date.now() - 86400000*10) },
                
                // Poornima (2)
                { _id: 'm4', customerName: 'Vikram Patel', phoneNumber: '+919888877777', status: 'Contacted', callStatus: 'Busy', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 172800000), lastRepliedAt: new Date(Date.now() - 170000000), assignedSalesRep: { name: 'Poornima' }, createdAt: new Date(Date.now() - 86400000*5) },
                { _id: 'm10', customerName: 'Deepak Rao', phoneNumber: '+919222211111', status: 'New Lead', callStatus: 'Not Received', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 1800000), lastRepliedAt: null, assignedSalesRep: { name: 'Poornima' }, createdAt: new Date(Date.now() - 86400000) },
                
                // Aravinda (2)
                { _id: 'm5', customerName: 'Sunita Das', phoneNumber: '+919777766666', status: 'Follow-up Scheduled', callStatus: 'WhatsApp', leadSource: 'WhatsApp', lastMessageAt: new Date(), lastRepliedAt: new Date(Date.now() - 1000000), assignedSalesRep: { name: 'Aravinda' }, createdAt: new Date(Date.now() - 86400000*4) },
                { _id: 'm11', customerName: 'Megha Jain', phoneNumber: '+919111100000', status: 'Follow-up Scheduled', callStatus: 'WhatsApp', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 3600000*3), lastRepliedAt: new Date(Date.now() - 3600000*2), assignedSalesRep: { name: 'Aravinda' }, createdAt: new Date(Date.now() - 86400000*2) },
                
                // Bhavani (2)
                { _id: 'm6', customerName: 'Rahul Verma', phoneNumber: '+919666655555', status: 'Negotiation', callStatus: 'Received', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 10000), lastRepliedAt: null, assignedSalesRep: { name: 'Bhavani' }, createdAt: new Date(Date.now() - 86400000*3) },
                { _id: 'm12', customerName: 'Sanjay Gupta', phoneNumber: '+919000099999', status: 'Negotiation', callStatus: 'Switched Off', leadSource: 'WhatsApp', lastMessageAt: new Date(Date.now() - 45000), lastRepliedAt: null, assignedSalesRep: { name: 'Bhavani' }, createdAt: new Date(Date.now() - 3600000*4) }
            ];
            
            if (req.query.status) {
                return res.json(mockLeads.filter(l => l.status === req.query.status));
            }
            return res.json(mockLeads);
        }
        res.json(leads);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/leads/pending — leads where customer messaged but rep hasn't replied
router.get('/pending', protect, async (req, res) => {
    try {
        let leads;
        try {
            leads = await Lead.find({
                $and: [
                    { status: { $nin: ['Converted', 'Lost'] } },
                    {
                        $or: [
                            { lastRepliedAt: null },
                            { $expr: { $gt: ['$lastMessageAt', '$lastRepliedAt'] } }
                        ]
                    }
                ]
            })
                .populate('assignedSalesRep', 'name email')
                .sort({ lastMessageAt: -1 });
        } catch (dbErr) {
            console.warn('⚠️ Pending leads DB error, providing Mock Data');
            return res.json([
                { _id: 'm2', customerName: 'Suresh Kumar', phoneNumber: '+919988776655', status: 'New Lead', lastMessageAt: new Date(Date.now() - 3600000), assignedSalesRep: { name: 'Shaila' }, farmerDetails: { state: 'Maharashtra' } },
                { _id: 'm6', customerName: 'Rahul Verma', phoneNumber: '+919666655555', status: 'Negotiation', lastMessageAt: new Date(Date.now() - 86400000 * 2), assignedSalesRep: { name: 'Bhavani' }, farmerDetails: { state: 'Telangana' } },
                { _id: 'm8', customerName: 'Priya Iyer', phoneNumber: '+919444433333', status: 'New Lead', lastMessageAt: new Date(Date.now() - 86400000 * 5), assignedSalesRep: { name: 'Shaila' }, farmerDetails: { state: 'Tamil Nadu' } },
                { _id: 'm9', customerName: 'Arjun Reddy', phoneNumber: '+919333322222', status: 'Interested', lastMessageAt: new Date(Date.now() - 86400000 * 3), assignedSalesRep: { name: 'Mandara' }, farmerDetails: { state: 'Andhra Pradesh' } },
                { _id: 'm10', customerName: 'Deepak Rao', phoneNumber: '+919222211111', status: 'New Lead', lastMessageAt: new Date(Date.now() - 86400000 * 10), assignedSalesRep: { name: 'Poornima' }, farmerDetails: { state: 'Maharashtra' } },
                { _id: 'm12', customerName: 'Sanjay Gupta', phoneNumber: '+919000099999', status: 'Negotiation', lastMessageAt: new Date(Date.now() - 86400000 * 4), assignedSalesRep: { name: 'Bhavani' }, farmerDetails: { state: 'Kerala' } },
                { _id: 'm14', customerName: 'Sagar Nayak', phoneNumber: '+919870022334', status: 'New Lead', lastMessageAt: new Date(Date.now() - 3600000 * 5), assignedSalesRep: { name: 'Shaila' }, farmerDetails: { state: 'Telangana' } }
            ]);
        }
        res.json(leads);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Demo Mode Session Store (Temporary memory for demo persistence)
const demoMessages = {
    m1: [
        { _id: 'msg1', direction: 'inbound', messageText: 'I am interested in the high-yield seeds.', timestamp: new Date(Date.now() - 3600000*24) },
        { _id: 'msg2', direction: 'outbound', messageText: 'Hello Ramesh! We have several varieties. Are you looking for organic?', timestamp: new Date(Date.now() - 3600000*23) },
        { _id: 'msg3', direction: 'inbound', messageText: 'Yes, organic specifically.', timestamp: new Date(Date.now() - 3600000) }
    ],
    m2: [
        { _id: 'msg4', direction: 'inbound', messageText: 'Hi, what is the price for bulk order?', timestamp: new Date(Date.now() - 3600000) }
    ],
    m6: [
        { _id: 'msg5', direction: 'inbound', messageText: 'Can you offer a 10% discount?', timestamp: new Date(Date.now() - 7200000) },
        { _id: 'msg6', direction: 'outbound', messageText: 'I can do 5% for orders over 50kg.', timestamp: new Date(Date.now() - 3600000) },
        { _id: 'msg7', direction: 'inbound', messageText: 'I need 100kg, please check with your manager.', timestamp: new Date(Date.now() - 10000) }
    ],
    m13: [
        { _id: 'msg8', direction: 'inbound', messageText: 'I want to confirm my order.', timestamp: new Date(Date.now() - 86400000) },
        { _id: 'msg9', direction: 'outbound', messageText: 'Great choice Kavita! Your order is confirmed.', timestamp: new Date(Date.now() - 600000) }
    ]
};

// Export for use in other routes (like messages.js)
router.demoMessages = demoMessages;

// GET /api/leads/:id — single lead with conversation history
router.get('/:id', protect, async (req, res) => {
    try {
        let lead, messages;
        try {
            lead = await Lead.findById(req.params.id).populate('assignedSalesRep', 'name email');
            if (!lead) return res.status(404).json({ error: 'Lead not found' });
            messages = await Message.find({ leadId: lead._id }).sort({ timestamp: 1 });
        } catch (dbErr) {
            console.warn('⚠️ Lead detail DB error, providing Mock Data');
            const mockDetailLeads = [
                { 
                    _id: 'm1', customerName: 'Ramesh Sharma', phoneNumber: '+919876543210', status: 'Interested', callStatus: 'Received', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Amaresh' }, createdAt: new Date(Date.now() - 86400000*2),
                    farmerDetails: { farmerName: 'Ramesh Sharma', villageTaluk: 'Mysuru', state: 'Karnataka' },
                    productInterest: ['Brush Cutter Machine', 'Dumper'], salesStatus: 'Hot/very intrested', orderBooked: { products: [{ productName: 'Dumper', amount: 25000 }], totalAmount: 25000 }
                },
                { 
                    _id: 'm2', customerName: 'Suresh Kumar', phoneNumber: '+919988776655', status: 'New Lead', callStatus: 'None', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Shaila' }, createdAt: new Date(Date.now() - 3600000*2),
                    farmerDetails: { farmerName: 'Suresh Kumar', villageTaluk: 'Kolhapur', state: 'Maharashtra' }
                },
                { 
                    _id: 'm3', customerName: 'Anita Singh', phoneNumber: '+919123456789', status: 'Converted', callStatus: 'Booked', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Mandara' }, createdAt: new Date(Date.now() - 86400000*7),
                    farmerDetails: { farmerName: 'Anita Singh', villageTaluk: 'Tirupati', state: 'Andhra Pradesh' },
                    productInterest: ['Trolley With Machine'], salesStatus: 'Ordered', orderBooked: { products: [{ productName: 'Trolley With Machine', amount: 45000 }], totalAmount: 45000 }
                },
                { 
                    _id: 'm4', customerName: 'Vikram Patel', phoneNumber: '+919888877777', status: 'Contacted', callStatus: 'Busy', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Poornima' }, createdAt: new Date(Date.now() - 86400000*5),
                    farmerDetails: { farmerName: 'Vikram Patel', villageTaluk: 'Wayanad', state: 'Kerala' },
                    productInterest: ['Wheel barrow'], salesStatus: 'Mild/ later'
                },
                { 
                    _id: 'm5', customerName: 'Sunita Das', phoneNumber: '+919777766666', status: 'Follow-up Scheduled', callStatus: 'WhatsApp', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Aravinda' }, createdAt: new Date(Date.now() - 86400000*4),
                    farmerDetails: { farmerName: 'Sunita Das', villageTaluk: 'Coimbatore', state: 'Tamil Nadu' },
                    productInterest: ['Side pack Brush Cutter Trolley'], salesStatus: 'Hot/very intrested'
                },
                { 
                    _id: 'm6', customerName: 'Rahul Verma', phoneNumber: '+919666655555', status: 'Negotiation', callStatus: 'Received', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Bhavani' }, createdAt: new Date(Date.now() - 86400000*3),
                    farmerDetails: { farmerName: 'Rahul Verma', villageTaluk: 'Warangal', state: 'Telangana' },
                    productInterest: ['Brush Cutter Machine', 'Blade protector'], salesStatus: 'Hot/very intrested'
                },
                { 
                    _id: 'm7', customerName: 'Kushal Gowda', phoneNumber: '+919555544444', status: 'Lost', callStatus: 'Not interested', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Amaresh' }, createdAt: new Date(Date.now() - 86400000*10),
                    farmerDetails: { farmerName: 'Kushal Gowda', villageTaluk: 'Hassan', state: 'Karnataka' },
                    salesStatus: 'Cold/not intrested'
                },
                { 
                    _id: 'm8', customerName: 'Priya Iyer', phoneNumber: '+919444433333', status: 'New Lead', callStatus: 'None', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Shaila' }, createdAt: new Date(),
                    farmerDetails: { farmerName: 'Priya Iyer', villageTaluk: 'Madurai', state: 'Tamil Nadu' }
                },
                { 
                    _id: 'm9', customerName: 'Arjun Reddy', phoneNumber: '+919333322222', status: 'Interested', callStatus: 'Received', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Mandara' }, createdAt: new Date(Date.now() - 3600000),
                    farmerDetails: { farmerName: 'Arjun Reddy', villageTaluk: 'Kurnool', state: 'Andhra Pradesh' },
                    productInterest: ['Dumper', 'Wheel barrow'], salesStatus: 'Hot/very intrested', orderBooked: { products: [{ productName: 'Dumper', amount: 25000 }], totalAmount: 25000 }
                },
                { 
                    _id: 'm10', customerName: 'Deepak Rao', phoneNumber: '+919222211111', status: 'New Lead', callStatus: 'Not Received', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Poornima' }, createdAt: new Date(Date.now() - 86400000),
                    farmerDetails: { farmerName: 'Deepak Rao', villageTaluk: 'Pune', state: 'Maharashtra' }
                },
                { 
                    _id: 'm11', customerName: 'Megha Jain', phoneNumber: '+919111100000', status: 'Follow-up Scheduled', callStatus: 'WhatsApp', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Aravinda' }, createdAt: new Date(Date.now() - 86400000*2),
                    farmerDetails: { farmerName: 'Megha Jain', villageTaluk: 'Nashik', state: 'Maharashtra' },
                    productInterest: ['Brush Cutter Machine'], salesStatus: 'Mild/ later'
                },
                { 
                    _id: 'm12', customerName: 'Sanjay Gupta', phoneNumber: '+919000099999', status: 'Negotiation', callStatus: 'Switched Off', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Bhavani' }, createdAt: new Date(Date.now() - 3600000*4),
                    farmerDetails: { farmerName: 'Sanjay Gupta', villageTaluk: 'Palakkad', state: 'Kerala' },
                    productInterest: ['Assessories'], salesStatus: 'Dealer'
                },
                { 
                    _id: 'm13', customerName: 'Kavita Hegde', phoneNumber: '+919880011223', status: 'Converted', callStatus: 'Booked', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Amaresh' }, createdAt: new Date(Date.now() - 86400000*3),
                    farmerDetails: { farmerName: 'Kavita Hegde', villageTaluk: 'Udupi', state: 'Karnataka' },
                    productInterest: ['Side pack Brush Cutter Trolley'], salesStatus: 'Ordered', orderBooked: { products: [{ productName: 'side pack Trolley', amount: 15000 }], totalAmount: 15000 }
                },
                { 
                    _id: 'm14', customerName: 'Sagar Nayak', phoneNumber: '+919870022334', status: 'New Lead', callStatus: 'Not Reachable', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Shaila' }, createdAt: new Date(),
                    farmerDetails: { farmerName: 'Sagar Nayak', villageTaluk: 'Khammam', state: 'Telangana' }
                },
                { 
                    _id: 'm15', customerName: 'Radha Murthy', phoneNumber: '+919860033445', status: 'Converted', callStatus: 'Booked', leadSource: 'WhatsApp', assignedSalesRep: { name: 'Mandara' }, createdAt: new Date(Date.now() - 86400000*10),
                    farmerDetails: { farmerName: 'Radha Murthy', villageTaluk: 'Salem', state: 'Tamil Nadu' },
                    productInterest: ['Back Pack Brush cutter Trolley'], salesStatus: 'Ordered', orderBooked: { products: [{ productName: 'Trolley with Machine', amount: 20000 }, { productName: 'Blade protector', amount: 1500 }], totalAmount: 21500 }
                }
            ];
            lead = mockDetailLeads.find(l => l._id === req.params.id) || mockDetailLeads[0];
            
            // Return from demo store or default
            return res.json({ lead, messages: demoMessages[lead._id] || [] });
        }
        res.json({ lead, messages });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/leads/:id/details — update lead status and details
router.patch('/:id/details', protect, async (req, res) => {
    try {
        const { status, callStatus, farmerDetails, productInterest, salesStatus, orderBooked } = req.body;
        const updateData = {};
        if (status) updateData.status = status;
        if (callStatus) updateData.callStatus = callStatus;
        if (farmerDetails) updateData.farmerDetails = farmerDetails;
        if (productInterest) updateData.productInterest = productInterest;
        if (salesStatus !== undefined) updateData.salesStatus = salesStatus;
        if (orderBooked) updateData.orderBooked = orderBooked;

        const lead = await Lead.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate('assignedSalesRep', 'name email');
        if (!lead) return res.status(404).json({ error: 'Lead not found' });

        // ── ORDER CONVERSION FLOW ──────────────────────────────────────────
        if (status === 'Converted') {
            // Create order record
            const order = await Order.create({
                leadId: lead._id,
                customerName: lead.customerName,
                phoneNumber: lead.phoneNumber,
                confirmationSent: false
            });

            // Decrement rep's activeLeadCount
            if (lead.assignedSalesRep) {
                await SalesRep.findByIdAndUpdate(lead.assignedSalesRep._id || lead.assignedSalesRep, { $inc: { activeLeadCount: -1 } });
            }

            // Send WhatsApp confirmation message via Twilio
            try {
                const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
                const confirmMsg = `Hello ${lead.customerName}! 🎉 Your order has been confirmed. Our team will contact you shortly. Thank you for choosing us!`;
                await client.messages.create({
                    from: process.env.TWILIO_WHATSAPP_NUMBER,
                    to: `whatsapp:${lead.phoneNumber}`,
                    body: confirmMsg
                });
                await Order.findByIdAndUpdate(order._id, { confirmationSent: true });
                // Store outbound message
                await Message.create({ phoneNumber: lead.phoneNumber, messageText: confirmMsg, direction: 'outbound', leadId: lead._id });
                console.log(`[WA CONFIRM] Sent to ${lead.phoneNumber}`);
            } catch (waErr) {
                console.warn('[WA CONFIRM ERROR]', waErr.message);
            }
        }

        // If Lost, also decrement count
        if (status === 'Lost' && lead.assignedSalesRep) {
            await SalesRep.findByIdAndUpdate(lead.assignedSalesRep._id || lead.assignedSalesRep, { $inc: { activeLeadCount: -1 } });
        }

        res.json(lead);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/leads/:id/notes — add a note
router.post('/:id/notes', protect, async (req, res) => {
    try {
        const { text } = req.body;
        const lead = await Lead.findByIdAndUpdate(
            req.params.id,
            { $push: { notes: { text } } },
            { new: true }
        );
        if (!lead) return res.status(404).json({ error: 'Lead not found' });
        res.json(lead);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
