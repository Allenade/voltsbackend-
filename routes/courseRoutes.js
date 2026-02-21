const express = require("express");
const router = express.Router();
const courseController = require("../controllers/courseController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", courseController.getAllCourses);
router.get("/:id", courseController.getCourse);
router.post("/", protect, adminOnly, courseController.createCourse);
router.put("/:id", protect, adminOnly, courseController.updateCourse);
router.delete("/:id", protect, adminOnly, courseController.deleteCourse);

module.exports = router;
