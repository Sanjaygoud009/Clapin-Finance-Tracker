const mongoose = require("mongoose");

const withdrawalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  joinedDate: {
    type: Date,
    required: true,
  },
  withdrawalDate: {
    type: Date,
    required: true,
  },
  amountPaidBack: {
    type: Number,
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ["Paid", "Pending"],
    required: true,
  },
});

module.exports = mongoose.model("Withdrawal", withdrawalSchema);