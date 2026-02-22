const cloudinary = require("../config/cloudinary");

exports.uploadProductImage = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const b64 = req.file.buffer.toString("base64");
    const dataUri = `data:${req.file.mimetype};base64,${b64}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "volts/products",
    });
    res.json({ url: result.secure_url });
  } catch (err) {
    res.status(500).json({ message: err.message || "Upload failed" });
  }
};
