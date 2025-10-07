const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema({
  serialNo: {
    type: Number,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  enrollmentNo: {
    type: String,
    required: true,
  },
  joiningDate: { // Changed from dateOfJoining
    type: Date,
    required: true,
  },
  amountPaid: {
    type: Number,
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ["Paid", "Pending"],
    required: true,
  },
  paymentPlatform: {
    type: String,
    enum: ["Cash", "Online", "UPI"],
    required: true,
  },
  batch: {
    type: String, // e.g., "2022-2026"
    required: true,
  }
});

module.exports = mongoose.model("Member", memberSchema);