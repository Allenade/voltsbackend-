const cron = require("node-cron");
const Product = require("../models/Product");
const Course = require("../models/Course");
const Bundle = require("../models/Bundle");

function startCronJobs() {
  // Run every 10 minutes - example: log counts (keeps DB connection warm, optional)
  cron.schedule("*/10 * * * *", async () => {
    try {
      const [products, courses, bundles] = await Promise.all([
        Product.countDocuments(),
        Course.countDocuments(),
        Bundle.countDocuments(),
      ]);
      console.log(`[Cron] Counts - Products: ${products}, Courses: ${courses}, Bundles: ${bundles}`);
    } catch (err) {
      console.error("[Cron] Error:", err.message);
    }
  });

  // Run daily at midnight (00:00) - example: you can add cleanup or reports here
  cron.schedule("0 0 * * *", async () => {
    try {
      console.log("[Cron] Daily job ran at", new Date().toISOString());
      // Add your daily logic here (e.g. cleanup, send report)
    } catch (err) {
      console.error("[Cron] Daily job error:", err.message);
    }
  });

  console.log("Cron jobs started (every 10 min + daily at midnight)");
}

module.exports = { startCronJobs };
