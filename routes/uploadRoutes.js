const express = require("express");
const router = express.Router();
const uploadController = require("../controllers/uploadController");
const upload = require("../config/multer");
const { protect, adminOnly } = require("../middleware/auth");

router.post(
  "/product-image",
  protect,
  adminOnly,
  upload.single("image"),
  uploadController.uploadProductImage
);

module.exports = router;
