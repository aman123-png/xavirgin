// models/ChatHistory.js
const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
    userInfoId: { type: mongoose.Schema.Types.ObjectId, ref: "UserInfo" },
    clientId: { type: String, required: true },
    question: { type: String, required: true },
    reply: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
