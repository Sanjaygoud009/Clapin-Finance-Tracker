const mongoose = require("mongoose");

const treasurerSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  fromDate: Date,
  toDate: Date, // null means current treasurer
});

module.exports = mongoose.model("Treasurer", treasurerSchema);
