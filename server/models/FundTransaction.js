const mongoose = require("mongoose");

const fundTransactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["used", "withdrawal"],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  purpose: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model("FundTransaction", fundTransactionSchema);
