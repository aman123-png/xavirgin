const mongoose = require("mongoose");

const clientAppSchema = new mongoose.Schema({
  clientId: { type: String, required: true, unique: true }, // e.g., "x-bot-1254653"
  origin: { type: String, required: true }, // domain where it's used
  status: {
    type: String,
    enum: ["active", "disabled", "suspended"],
    default: "active"
  },
  dailyLimit: { type: Number, default: 1000 }, // configurable per client
  requestCount: { type: Number, default: 0 },
  lastRequestDate: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("ClientApp", clientAppSchema);
