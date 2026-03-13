const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

// GET /api/stats — dashboard summary
router.get('/', protect, async (req, res) => {
    try {
        let totalLeads, converted, conversionRate, byStatus, pending, totalMessages;

        try {
            totalLeads = await Lead.countDocuments();
            converted = await Lead.countDocuments({ status: 'Converted' });
            conversionRate = totalLeads > 0 ? ((converted / totalLeads) * 100).toFixed(1) : 0;

            const stages = ['New Lead', 'Contacted', 'Follow-up Scheduled', 'Interested', 'Negotiation', 'Converted', 'Lost'];
            byStatus = {};
            for (const stage of stages) {
                byStatus[stage] = await Lead.countDocuments({ status: stage });
            }

            pending = await Lead.countDocuments({
                status: { $nin: ['Converted', 'Lost'] },
                $or: [{ lastRepliedAt: null }, { $expr: { $gt: ['$lastMessageAt', '$lastRepliedAt'] } }]
            });

            totalMessages = await Message.countDocuments();

            // Aggregation for Pie Charts
            productInterestData = await Lead.aggregate([
                { $unwind: "$productInterest" },
                { $group: { _id: "$productInterest", count: { $sum: 1 } } }
            ]);
            
            salesStatusData = await Lead.aggregate([
                { $group: { _id: { $cond: [{ $eq: ["$salesStatus", ""] }, "Unassigned", "$salesStatus"] }, count: { $sum: 1 } } }
            ]);

            orderBookedData = await Lead.aggregate([
                { $unwind: "$orderBooked.products" },
                { $group: { _id: "$orderBooked.products.productName", revenue: { $sum: "$orderBooked.products.amount" }, quantity: { $sum: 1 } } }
            ]);

            const salesReps = await Lead.aggregate([
                { $group: { _id: "$assignedSalesRep", count: { $sum: 1 } } },
                { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'rep' } },
                { $unwind: { path: "$rep", preserveNullAndEmptyArrays: true } },
                { $project: { _id: { $ifNull: ["$rep.name", "Unassigned"] }, count: 1 } }
            ]);
            salesRepData = salesReps;

            stateData = await Lead.aggregate([
                { $group: { _id: { $cond: [{ $eq: ["$farmerDetails.state", ""] }, "Unknown", "$farmerDetails.state"] }, count: { $sum: 1 } } }
            ]);

            // Group leads by creation date (last 7 days)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            dailyActivityData = await Lead.aggregate([
                { $match: { createdAt: { $gte: sevenDaysAgo } } },
                { $group: { 
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
                    newLeads: { $sum: 1 },
                    converted: { $sum: { $cond: [{ $eq: ["$status", "Converted"] }, 1, 0] } } 
                } },
                { $sort: { _id: 1 } }
            ]);

        } catch (dbErr) {
            console.warn('⚠️ Stats DB error, providing Mock Data for Dashboard');
            return res.json({
                totalLeads: 142,
                converted: 10,
                conversionRate: "7.0",
                byStatus: { "New Lead": 15, "Contacted": 22, "Follow-up Scheduled": 31, "Interested": 12, "Negotiation": 42, "Converted": 10, "Lost": 10 },
                pending: 18,
                totalMessages: 3500,
                isDemo: true,
                // Mock Pie Chart Data
                productInterestData: [
                    { _id: "Brush Cutter Machine", count: 45 },
                    { _id: "Side pack Brush Cutter Trolley", count: 28 },
                    { _id: "Dumper", count: 35 },
                    { _id: "Trolley With Machine", count: 40 },
                    { _id: "Wheel barrow", count: 18 },
                    { _id: "Blade protector", count: 12 },
                    { _id: "Back Pack Brush cutter Trolley", count: 22 },
                    { _id: "Assessories", count: 54 },
                    { _id: "Other Product", count: 15 }
                ],
                salesStatusData: [
                    { _id: "Ordered", count: 35 },
                    { _id: "Hot/very intrested", count: 45 },
                    { _id: "Mild/ later", count: 25 },
                    { _id: "Cold/not intrested", count: 15 },
                    { _id: "Old Purchased", count: 20 },
                    { _id: "Dealer", count: 8 },
                    { _id: "Unassigned", count: 8 }
                ],
                orderBookedData: [
                    { _id: "side pack Trolley", revenue: 125000, quantity: 25 },
                    { _id: "Back Pack trolley", revenue: 85000, quantity: 15 },
                    { _id: "Trolley with Machine", revenue: 210000, quantity: 30 },
                    { _id: "Dumper", revenue: 450000, quantity: 18 },
                    { _id: "Wheel barrow", revenue: 55000, quantity: 10 },
                    { _id: "Blade protector", revenue: 15000, quantity: 45 },
                    { _id: "Brush cutter", revenue: 320000, quantity: 35 }
                ],
                salesRepData: [
                    { _id: "Amaresh", count: 32 },
                    { _id: "Shaila", count: 28 },
                    { _id: "Mandara", count: 25 },
                    { _id: "Poornima", count: 18 },
                    { _id: "Aravinda", count: 24 },
                    { _id: "Bhavani", count: 15 }
                ],
                stateData: [
                    { _id: "Karnataka", count: 42 },
                    { _id: "Maharashtra", count: 35 },
                    { _id: "Andhra Pradesh", count: 28 },
                    { _id: "Tamil Nadu", count: 22 },
                    { _id: "Kerala", count: 18 },
                    { _id: "Telangana", count: 25 },
                    { _id: "Gujarat", count: 12 }
                ],
                dailyActivityData: (() => {
                    const data = [];
                    const today = new Date();
                    for (let i = 6; i >= 0; i--) {
                        const d = new Date(today);
                        d.setDate(today.getDate() - i);
                        data.push({
                            _id: d.toLocaleDateString('en-US', { weekday: 'short' }),
                            newLeads: Math.floor(Math.random() * 20) + 10,
                            converted: Math.floor(Math.random() * 8) + 1
                        });
                    }
                    return data;
                })()
            });
        }

        res.json({ 
            totalLeads, converted, conversionRate, byStatus, pending, totalMessages,
            productInterestData, salesStatusData, orderBookedData, salesRepData, 
            stateData, dailyActivityData
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
