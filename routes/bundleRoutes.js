const express = require("express");
const router = express.Router();
const bundleController = require("../controllers/bundleController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", bundleController.getAllBundles);
router.get("/:id", bundleController.getBundle);
router.post("/", protect, adminOnly, bundleController.createBundle);
router.put("/:id", protect, adminOnly, bundleController.updateBundle);
router.delete("/:id", protect, adminOnly, bundleController.deleteBundle);

module.exports = router;
