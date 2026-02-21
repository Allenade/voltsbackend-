const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, trim: true },
    fullDescription: { type: String, trim: true },
    category: { type: String, trim: true },
    typeOfPackage: { type: String, trim: true },
    amount: { type: Number, required: true },
    quantity: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Draft"], default: "Active" },
    availabilityStatus: {
      type: String,
      enum: ["In Stock", "Out of Stock"],
      default: "In Stock",
    },
    imageUrls: [{ type: String }],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
