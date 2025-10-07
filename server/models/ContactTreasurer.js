const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: String,
  phone: String,
  fromDate: Date,
  toDate: Date // null if current treasurer
});

module.exports = mongoose.model("TreasurerContact", contactSchema);