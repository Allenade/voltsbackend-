const Product = require("../models/Product");
const Course = require("../models/Course");
const Bundle = require("../models/Bundle");
const User = require("../models/user");

exports.getStats = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [totalProducts, recentlyAddedProducts, totalCourses, totalBundles, totalUsers] =
      await Promise.all([
        Product.countDocuments(),
        Product.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
        Course.countDocuments(),
        Bundle.countDocuments(),
        User.countDocuments(),
      ]);

    res.json({
      totalProducts,
      recentlyAddedProducts,
      totalCourses,
      totalBundles,
      totalUsers,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch stats" });
  }
};
