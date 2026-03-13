const SalesRep = require('../models/SalesRep');
const Lead = require('../models/Lead');

/**
 * Assigns the SalesRep with the lowest activeLeadCount to the given lead.
 * Increments that rep's activeLeadCount atomically.
 * @returns {SalesRep|null}
 */
const assignLeadToRep = async (leadId) => {
    try {
        // Find rep with fewest active leads
        const rep = await SalesRep.findOneAndUpdate(
            {}, // among all reps
            { $inc: { activeLeadCount: 1 } },
            { sort: { activeLeadCount: 1 }, new: true }
        );

        if (!rep) return null;

        // Update the lead with the assigned rep
        await Lead.findByIdAndUpdate(leadId, { assignedSalesRep: rep._id });

        console.log(`[ASSIGN] Lead ${leadId} → ${rep.name} (${rep.activeLeadCount} active leads)`);
        return rep;
    } catch (err) {
        console.error('[ASSIGN ERROR]', err.message);
        return null;
    }
};

module.exports = { assignLeadToRep };
