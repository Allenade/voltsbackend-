const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, trim: true },
    outline: [{ type: String }],
    numberOfLessons: { type: Number, default: 0 },
    totalTime: { type: String, trim: true },
    amount: { type: Number, required: true },
    imageUrl: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
