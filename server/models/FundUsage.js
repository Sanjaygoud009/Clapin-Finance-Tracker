const mongoose = require("mongoose");

const fundUsageSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  purpose: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["Expense", "Income"], // Added an "Income" type for funds received
    required: true,
  },
});

module.exports = mongoose.model("FundUsage", fundUsageSchema);