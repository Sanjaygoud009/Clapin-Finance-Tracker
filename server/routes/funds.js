const express = require("express");
const router = express.Router();
const FundUsage = require("../models/FundUsage");
const Withdrawal = require("../models/Withdrawal");
const { checkAuth } = require("../middleware/auth");

// @route   POST /api/funds
// @desc    Add a new fund transaction (Expense or Income)
// @access  Admin
router.post("/", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const newTransaction = new FundUsage(req.body);
        const saved = await newTransaction.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   POST /api/funds/withdrawal
// @desc    Add a new withdrawal record
// @access  Admin
router.post("/withdrawal", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const newWithdrawal = new Withdrawal(req.body);
        const saved = await newWithdrawal.save();
        res.status(201).json(saved);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/funds
// @desc    Get all fund transactions and withdrawals
// @access  Public
router.get("/", async (_req, res) => {
    try {
        const expenses = await FundUsage.find({ type: "Expense" }).sort({ date: -1 });
        const income = await FundUsage.find({ type: "Income" }).sort({ date: -1 });
        const withdrawals = await Withdrawal.find().sort({ withdrawalDate: -1 });
        res.json({ expenses, income, withdrawals });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   GET /api/funds/totals
// @desc    Calculate and return totals
// @access  Public
router.get("/totals", async (_req, res) => {
    try {
        const totalIncome = (await FundUsage.aggregate([
            { $match: { type: "Income" } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]))[0]?.total || 0;

        const totalExpenses = (await FundUsage.aggregate([
            { $match: { type: "Expense" } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]))[0]?.total || 0;
        
        const totalWithdrawals = (await Withdrawal.aggregate([
            { $group: { _id: null, total: { $sum: "$amountPaidBack" } } }
        ]))[0]?.total || 0;

        const currentBalance = totalIncome - totalExpenses - totalWithdrawals;

        res.json({
            totalCollected: totalIncome,
            totalSpent: totalExpenses,
            totalWithdrawn: totalWithdrawals,
            currentBalance: currentBalance,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   PUT /api/funds/:id
// @desc    Edit fund transaction
// @access  Admin
router.put("/:id", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const updated = await FundUsage.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   PUT /api/funds/withdrawal/:id
// @desc    Edit withdrawal
// @access  Admin
router.put("/withdrawal/:id", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        const updated = await Withdrawal.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   DELETE /api/funds/:id
// @desc    Delete fund transaction
// @access  Admin
router.delete("/:id", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        await FundUsage.findByIdAndDelete(req.params.id);
        res.json({ message: "Transaction removed" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   DELETE /api/funds/withdrawal/:id
// @desc    Delete withdrawal
// @access  Admin
router.delete("/withdrawal/:id", checkAuth, async (req, res) => {
    if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
    try {
        await Withdrawal.findByIdAndDelete(req.params.id);
        res.json({ message: "Withdrawal removed" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;