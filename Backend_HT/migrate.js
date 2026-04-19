require("dotenv").config();
const mongoose = require("mongoose");

// Old Habit Schema
const OldHabitSchema = new mongoose.Schema({
  habitNo: Number,
  title: String,
  completed: Boolean,
  date: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

// New Habit Schema
const NewHabitSchema = new mongoose.Schema({
  title: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// HabitCompletion Schema
const HabitCompletionSchema = new mongoose.Schema({
  habitTemplateId: { type: mongoose.Schema.Types.ObjectId, ref: "Habit" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  date: Date,
  completed: { type: Boolean, default: true },
}, { timestamps: true });

const OldHabit = mongoose.model("OldHabit", OldHabitSchema, "habits");
const NewHabit = mongoose.model("NewHabit", NewHabitSchema, "habits");
const HabitCompletion = mongoose.model("HabitCompletion", HabitCompletionSchema);

async function migrateHabits() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Get all old habits
    const oldHabits = await OldHabit.find({});
    console.log(`Found ${oldHabits.length} old habits`);

    // Group habits by user and title to create unique habit templates
    const habitTemplates = new Map();
    const completions = [];

    for (const oldHabit of oldHabits) {
      const key = `${oldHabit.userId}_${oldHabit.title}`;
      
      if (!habitTemplates.has(key)) {
        habitTemplates.set(key, {
          title: oldHabit.title,
          userId: oldHabit.userId,
          isActive: true,
          createdAt: oldHabit.createdAt,
          updatedAt: oldHabit.updatedAt
        });
      }

      // If the old habit was completed, create a completion record
      if (oldHabit.completed) {
        completions.push({
          userId: oldHabit.userId,
          date: new Date(oldHabit.date),
          completed: true,
          title: oldHabit.title // Temporary field to link later
        });
      }
    }

    // Clear existing habits collection
    await NewHabit.deleteMany({});
    console.log("Cleared existing habits");

    // Insert new habit templates
    const newHabits = Array.from(habitTemplates.values());
    const insertedHabits = await NewHabit.insertMany(newHabits);
    console.log(`Created ${insertedHabits.length} habit templates`);

    // Create completion records
    const completionRecords = [];
    for (const completion of completions) {
      const habitTemplate = insertedHabits.find(h => 
        h.title === completion.title && 
        h.userId.toString() === completion.userId.toString()
      );
      
      if (habitTemplate) {
        completionRecords.push({
          habitTemplateId: habitTemplate._id,
          userId: completion.userId,
          date: completion.date,
          completed: true
        });
      }
    }

    if (completionRecords.length > 0) {
      await HabitCompletion.insertMany(completionRecords);
      console.log(`Created ${completionRecords.length} completion records`);
    }

    console.log("Migration completed successfully!");
    
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await mongoose.disconnect();
  }
}

migrateHabits();