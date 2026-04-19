const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  addHabit,
  getHabitsByDate,
  toggleHabit,
  deleteHabit,
  getHabitAnalytics,
  setHabitGoal,
  deleteHabitGoal,
} = require("../controllers/habitController");

const router = express.Router();

router.post("/", authMiddleware, addHabit);
router.get("/", authMiddleware, getHabitsByDate);
router.get("/analytics", authMiddleware, getHabitAnalytics);
router.post("/goals", authMiddleware, setHabitGoal);
router.delete("/goals/:goalId", authMiddleware, deleteHabitGoal);
router.patch("/:habitNo", authMiddleware, toggleHabit);
router.delete("/:habitNo", authMiddleware, deleteHabit);

module.exports = router;
