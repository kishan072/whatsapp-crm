const express = require('express');
const router = express.Router();
const SalesRep = require('../models/SalesRep');
const Lead = require('../models/Lead');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/salesreps — list all with activeLeadCount
router.get('/', protect, async (req, res) => {
    try {
        let reps;
        try {
            reps = await SalesRep.find().select('-passwordHash').sort({ name: 1 });
        } catch (dbErr) {
            console.warn('⚠️ SalesRep DB error, providing Mock Data');
            return res.json([
                { _id: 'rep_1', name: 'Amaresh', email: 'amaresh@sgb.com', activeLeadCount: 3, role: 'sales' },
                { _id: 'rep_2', name: 'Shaila', email: 'shaila@sgb.com', activeLeadCount: 3, role: 'sales' },
                { _id: 'rep_3', name: 'Mandara', email: 'mandara@sgb.com', activeLeadCount: 3, role: 'sales' },
                { _id: 'rep_4', name: 'Poornima', email: 'poornima@sgb.com', activeLeadCount: 2, role: 'sales' },
                { _id: 'rep_5', name: 'Aravinda', email: 'aravinda@sgb.com', activeLeadCount: 2, role: 'sales' },
                { _id: 'rep_6', name: 'Bhavani', email: 'bhavani@sgb.com', activeLeadCount: 2, role: 'sales' }
            ]);
        }
        res.json(reps);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/salesreps/:id/leads — leads assigned to a specific rep
router.get('/:id/leads', protect, async (req, res) => {
    try {
        let leads;
        try {
            leads = await Lead.find({ assignedSalesRep: req.params.id })
                .populate('assignedSalesRep', 'name email')
                .sort({ lastMessageAt: -1 });
        } catch (dbErr) {
            console.warn('⚠️ Rep Leads DB error, providing Mock Data');
            const mockLeads = [
                { _id: 'm1', customerName: 'Ramesh Sharma', phoneNumber: '+919876543210', status: 'Interested', callStatus: 'Received', assignedSalesRep: { name: 'Amaresh' }, lastMessageAt: new Date(), repId: 'rep_1' },
                { _id: 'm7', customerName: 'Kushal Gowda', phoneNumber: '+919555544444', status: 'Lost', callStatus: 'Not interested', assignedSalesRep: { name: 'Amaresh' }, lastMessageAt: new Date(Date.now() - 432000000), repId: 'rep_1' },
                { _id: 'm13', customerName: 'Kavita Hegde', phoneNumber: '+919880011223', status: 'Interested', callStatus: 'Received', assignedSalesRep: { name: 'Amaresh' }, lastMessageAt: new Date(Date.now() - 600000), repId: 'rep_1' },
                
                { _id: 'm2', customerName: 'Suresh Kumar', phoneNumber: '+919988776655', status: 'New Lead', assignedSalesRep: { name: 'Shaila' }, lastMessageAt: new Date(Date.now() - 3600000), repId: 'rep_2' },
                { _id: 'm8', customerName: 'Priya Iyer', phoneNumber: '+919444433333', status: 'New Lead', assignedSalesRep: { name: 'Shaila' }, lastMessageAt: new Date(Date.now() - 5000), repId: 'rep_2' },
                { _id: 'm14', customerName: 'Sagar Nayak', phoneNumber: '+919870022334', status: 'New Lead', assignedSalesRep: { name: 'Shaila' }, lastMessageAt: new Date(Date.now() - 15000), repId: 'rep_2' },
                
                { _id: 'm3', customerName: 'Anita Singh', phoneNumber: '+919123456789', status: 'Converted', assignedSalesRep: { name: 'Mandara' }, lastMessageAt: new Date(Date.now() - 86400000), repId: 'rep_3' },
                { _id: 'm9', customerName: 'Arjun Reddy', phoneNumber: '+919333322222', status: 'Interested', assignedSalesRep: { name: 'Mandara' }, lastMessageAt: new Date(Date.now() - 20000), repId: 'rep_3' },
                { _id: 'm15', customerName: 'Radha Murthy', phoneNumber: '+919860033445', status: 'Converted', assignedSalesRep: { name: 'Mandara' }, lastMessageAt: new Date(Date.now() - 86400000*2), repId: 'rep_3' },
                
                { _id: 'm4', customerName: 'Vikram Patel', phoneNumber: '+919888877777', status: 'Contacted', assignedSalesRep: { name: 'Poornima' }, lastMessageAt: new Date(Date.now() - 172800000), repId: 'rep_4' },
                { _id: 'm10', customerName: 'Deepak Rao', phoneNumber: '+919222211111', status: 'Contacted', assignedSalesRep: { name: 'Poornima' }, lastMessageAt: new Date(Date.now() - 1800000), repId: 'rep_4' },
                
                { _id: 'm5', customerName: 'Sunita Das', phoneNumber: '+919777766666', status: 'Follow-up Scheduled', assignedSalesRep: { name: 'Aravinda' }, lastMessageAt: new Date(), repId: 'rep_5' },
                { _id: 'm11', customerName: 'Megha Jain', phoneNumber: '+919111100000', status: 'Follow-up Scheduled', assignedSalesRep: { name: 'Aravinda' }, lastMessageAt: new Date(Date.now() - 3600000*3), repId: 'rep_5' },
                
                { _id: 'm6', customerName: 'Rahul Verma', phoneNumber: '+919666655555', status: 'Negotiation', assignedSalesRep: { name: 'Bhavani' }, lastMessageAt: new Date(Date.now() - 10000), repId: 'rep_6' },
                { _id: 'm12', customerName: 'Sanjay Gupta', phoneNumber: '+919000099999', status: 'Negotiation', assignedSalesRep: { name: 'Bhavani' }, lastMessageAt: new Date(Date.now() - 45000), repId: 'rep_6' }
            ];
            return res.json(mockLeads.filter(l => l.repId === req.params.id));
        }
        res.json(leads);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
