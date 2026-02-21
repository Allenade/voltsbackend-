const mongoose = require("mongoose");

const bundleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    discountedPrice: { type: Number, required: true },
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bundle", bundleSchema);
