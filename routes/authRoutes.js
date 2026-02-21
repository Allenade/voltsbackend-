const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { protect, adminOnly } = require("../middleware/auth");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/me", protect, authController.getMe);
router.post("/logout", protect, authController.logout);
router.get("/users", protect, adminOnly, authController.getAllUsers);
router.patch("/users/:id", protect, adminOnly, authController.updateUserRole);

module.exports = router;
