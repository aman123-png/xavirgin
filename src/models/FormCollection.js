const mongoose = require("mongoose");
const { Schema } = mongoose;

const formCollectionSchema = new Schema(
  {
    formName: { type: String, required: true },
    formData: { type: Schema.Types.Mixed, required: true },
    userInfoId: { type: String, required: true },
    clientId: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FormCollection", formCollectionSchema);
