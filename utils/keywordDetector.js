const KEYWORDS = [
    'interested', 'interest', 'price', 'pricing', 'details', 'detail',
    'order', 'buy', 'purchase', 'product', 'fertilizer', 'quote',
    'cost', 'available', 'availability', 'how much', 'want', 'need'
];

/**
 * Returns true if any keyword is found in the message text.
 * @param {string} text
 * @returns {boolean}
 */
const detectIntent = (text) => {
    if (!text) return false;
    const lower = text.toLowerCase();
    return KEYWORDS.some(kw => lower.includes(kw));
};

module.exports = { detectIntent, KEYWORDS };
