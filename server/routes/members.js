const express = require("express");
const router = express.Router();
const Member = require("../models/Member");
const { checkAuth } = require("../middleware/auth");

// @route   POST /api/members
// @desc    Add a new member
// @access  Admin
router.post("/", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const newMember = new Member(req.body);
        const saved = await newMember.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/members
// @desc    Get all members
// @access  Public
router.get("/", async (req, res) => {
    try {
        const members = await Member.find().sort({ joiningDate: 1 });
        res.json(members);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   GET /api/members/batch/:batch
// @desc    Get members by batch
// @access  Public
router.get("/batch/:batch", async (req, res) => {
    try {
        const batchMembers = await Member.find({ batch: req.params.batch });
        res.json(batchMembers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   DELETE /api/members/:id
// @desc    Delete member by ID
// @access  Admin
router.delete("/:id", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        await Member.findByIdAndDelete(req.params.id);
        res.json({ message: "Member removed successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   PUT /api/members/:id
// @desc    Edit member by ID
// @access  Admin
router.put("/:id", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const updated = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;