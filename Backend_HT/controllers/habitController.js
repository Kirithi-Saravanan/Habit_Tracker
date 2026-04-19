const Habit = require("../models/Habit");
const HabitCompletion = require("../models/HabitCompletion");
const HabitGoal = require("../models/HabitGoal");


const addHabit = async (req, res) => {
  try {
    const { title } = req.body;
    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const habit = await Habit.create({ title, userId });
    res.status(201).json(habit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


const getHabitsByDate = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get all active habits
    const habits = await Habit.find({ userId, isActive: true });
    
    // Get today's completions
    const completions = await HabitCompletion.find({
      userId,
      date: today,
      habitTemplateId: { $in: habits.map(h => h._id) }
    });
    
    // Combine habits with completion status
    const habitsWithStatus = habits.map(habit => {
      const completion = completions.find(c => c.habitTemplateId.toString() === habit._id.toString());
      return {
        _id: habit._id,
        title: habit.title,
        completed: !!completion,
        createdAt: habit.createdAt
      };
    });

    res.json(habitsWithStatus);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


const toggleHabit = async (req, res) => {
  try {
    const habitId = req.params.habitNo;
    const userId = req.user.id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const habit = await Habit.findOne({ _id: habitId, userId, isActive: true });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const existingCompletion = await HabitCompletion.findOne({
      habitTemplateId: habitId,
      userId,
      date: today
    });

    if (existingCompletion) {
      await HabitCompletion.deleteOne({ _id: existingCompletion._id });
      res.json({ _id: habitId, title: habit.title, completed: false });
    } else {
      await HabitCompletion.create({
        habitTemplateId: habitId,
        userId,
        date: today
      });
      res.json({ _id: habitId, title: habit.title, completed: true });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


const deleteHabit = async (req, res) => {
  try {
    const habitId = req.params.habitNo;
    const userId = req.user.id;

    const habit = await Habit.findOneAndUpdate(
      { _id: habitId, userId },
      { isActive: false },
      { new: true }
    );

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    res.json({ message: "Habit deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


const getHabitAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { days = 30 } = req.query;
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const habits = await Habit.find({ userId, isActive: true });
    const completions = await HabitCompletion.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    });
    const goals = await HabitGoal.find({ userId, isActive: true });
    
    // Basic analytics
    const analytics = habits.map(habit => {
      const habitCompletions = completions.filter(
        c => c.habitTemplateId.toString() === habit._id.toString()
      );
      
      let currentStreak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      for (let i = 0; i < parseInt(days); i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        
        const hasCompletion = habitCompletions.some(c => 
          c.date.toDateString() === checkDate.toDateString()
        );
        
        if (hasCompletion) {
          currentStreak++;
        } else {
          break;
        }
      }
      
      const habitGoals = goals.filter(g => g.habitId.toString() === habit._id.toString());
      
      return {
        habitId: habit._id,
        title: habit.title,
        totalCompletions: habitCompletions.length,
        completionRate: Math.round((habitCompletions.length / parseInt(days)) * 100),
        currentStreak,
        lastCompleted: habitCompletions.length > 0 
          ? habitCompletions[habitCompletions.length - 1].date 
          : null,
        goals: habitGoals,
        completions: habitCompletions
      };
    });
    
    // Weekly performance analysis
    const weeklyPerformance = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    dayNames.forEach(day => {
      weeklyPerformance[day] = { completed: 0, total: 0, rate: 0 };
    });
    
    completions.forEach(completion => {
      const dayOfWeek = dayNames[completion.date.getDay()];
      weeklyPerformance[dayOfWeek].completed++;
    });
    
    // Calculate total possible completions per day
    const totalDaysInPeriod = parseInt(days);
    const daysPerWeekday = Math.floor(totalDaysInPeriod / 7);
    
    Object.keys(weeklyPerformance).forEach(day => {
      const totalPossible = habits.length * daysPerWeekday;
      weeklyPerformance[day].total = totalPossible;
      weeklyPerformance[day].rate = totalPossible > 0 
        ? Math.round((weeklyPerformance[day].completed / totalPossible) * 100) 
        : 0;
    });
    
    // Time-based analysis
    const timeAnalysis = {
      morning: { completed: 0, total: 0, rate: 0 },
      afternoon: { completed: 0, total: 0, rate: 0 },
      evening: { completed: 0, total: 0, rate: 0 }
    };
    
    completions.forEach(completion => {
      const hour = completion.createdAt.getHours();
      if (hour >= 6 && hour < 12) {
        timeAnalysis.morning.completed++;
      } else if (hour >= 12 && hour < 18) {
        timeAnalysis.afternoon.completed++;
      } else {
        timeAnalysis.evening.completed++;
      }
    });
    
    const totalCompletions = completions.length;
    Object.keys(timeAnalysis).forEach(period => {
      timeAnalysis[period].total = totalCompletions;
      timeAnalysis[period].rate = totalCompletions > 0 
        ? Math.round((timeAnalysis[period].completed / totalCompletions) * 100) 
        : 0;
    });
    
    // Habit comparison (sorted by performance)
    const habitComparison = analytics
      .sort((a, b) => b.completionRate - a.completionRate)
      .map((habit, index) => ({
        rank: index + 1,
        habitId: habit.habitId,
        title: habit.title,
        completionRate: habit.completionRate,
        currentStreak: habit.currentStreak,
        trend: habit.completionRate >= 70 ? 'excellent' : 
               habit.completionRate >= 50 ? 'good' : 'needs_attention'
      }));
    
    res.json({
      habits: analytics,
      weeklyPerformance,
      timeAnalysis,
      habitComparison,
      summary: {
        totalHabits: habits.length,
        totalCompletions: completions.length,
        averageCompletionRate: Math.round(
          analytics.reduce((sum, h) => sum + h.completionRate, 0) / analytics.length
        ) || 0,
        bestDay: Object.entries(weeklyPerformance)
          .sort(([,a], [,b]) => b.rate - a.rate)[0]?.[0] || 'N/A',
        bestTime: Object.entries(timeAnalysis)
          .sort(([,a], [,b]) => b.rate - a.rate)[0]?.[0] || 'N/A'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// =======================
// SET HABIT GOAL
// =======================
const setHabitGoal = async (req, res) => {
  try {
    const { habitId, goalType, targetValue } = req.body;
    const userId = req.user.id;

    if (!habitId || !goalType || !targetValue) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if habit exists and belongs to user
    const habit = await Habit.findOne({ _id: habitId, userId, isActive: true });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    // Remove existing goal of same type for this habit
    await HabitGoal.findOneAndDelete({ habitId, userId, goalType });

    // Create new goal
    const goal = await HabitGoal.create({
      habitId,
      userId,
      goalType,
      targetValue
    });

    res.status(201).json(goal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// =======================
// DELETE HABIT GOAL
// =======================
const deleteHabitGoal = async (req, res) => {
  try {
    const goalId = req.params.goalId;
    const userId = req.user.id;

    const goal = await HabitGoal.findOneAndDelete({ _id: goalId, userId });
    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    res.json({ message: "Goal deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  addHabit,
  getHabitsByDate,
  toggleHabit,
  deleteHabit,
  getHabitAnalytics,
  setHabitGoal,
  deleteHabitGoal,
};