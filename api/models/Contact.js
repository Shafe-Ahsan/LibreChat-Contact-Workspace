const mongoose = require("mongoose");

const ContactSchema = new mongoose.Schema({
  name: String,
  company: String,
  role: String,
  email: String,
  notes: String,

  attributes: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },

  created_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Contact", ContactSchema);