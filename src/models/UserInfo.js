const mongoose = require("mongoose");

const userInfoSchema = new mongoose.Schema({
  ip: { type: String, required: true, unique: true },
  clientId: { type: String, required: true, unique: true },
  country: { type: String, required: true },
  region: { type: String },
  city: { type: String },
  dailyRequestCount: { type: Number, default: 0 },
  lastRequestDate: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("UserInfo", userInfoSchema, "xavirgin_bot_user_info");
