const mongoose = require("mongoose");
const { Schema } = mongoose;

const courseEnquirySchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    course: { type: String, required: true },
    message: { type: String },
    userInfoId: { type: String, required: true },
    clientId: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CourseEnquiry", courseEnquirySchema);
