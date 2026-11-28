const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getDailyReport ,getMonthToDateReport,getPreviousMonthReport} = require("../controllers/reportController");

router.get("/daily", authMiddleware, getDailyReport);
router.get("/monthly", authMiddleware, getMonthToDateReport);
router.get("/previous-month", authMiddleware, getPreviousMonthReport);

module.exports = router;