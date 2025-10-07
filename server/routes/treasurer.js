const express = require("express");
const router = express.Router();
const ContactTreasurer = require("../models/ContactTreasurer");
const { checkAuth } = require("../middleware/auth");

// @route   PUT /api/treasurer
// @desc    Update treasurer contact info
// @access  Admin
router.put('/', checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const { name, email, phone } = req.body;
        const result = await ContactTreasurer.findOneAndUpdate(
            {},
            { name, email, phone },
            { new: true, upsert: true }
        );
        res.json({ message: "Treasurer info updated", result });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;