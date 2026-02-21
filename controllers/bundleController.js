const Bundle = require("../models/Bundle");
const Course = require("../models/Course");

exports.createBundle = async (req, res) => {
  try {
    const bundle = await Bundle.create(req.body);
    const populated = await Bundle.findById(bundle._id).populate("courses");
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to create bundle" });
  }
};

exports.getAllBundles = async (req, res) => {
  try {
    const bundles = await Bundle.find().populate("courses").sort({ createdAt: -1 });
    res.json(bundles);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch bundles" });
  }
};

exports.getBundle = async (req, res) => {
  try {
    const bundle = await Bundle.findById(req.params.id).populate("courses");
    if (!bundle) return res.status(404).json({ message: "Bundle not found" });
    res.json(bundle);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch bundle" });
  }
};

exports.updateBundle = async (req, res) => {
  try {
    const bundle = await Bundle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("courses");
    if (!bundle) return res.status(404).json({ message: "Bundle not found" });
    res.json(bundle);
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to update bundle" });
  }
};

exports.deleteBundle = async (req, res) => {
  try {
    const bundle = await Bundle.findByIdAndDelete(req.params.id);
    if (!bundle) return res.status(404).json({ message: "Bundle not found" });
    res.json({ message: "Bundle deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete bundle" });
  }
};
