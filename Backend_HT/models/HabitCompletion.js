const mongoose = require("mongoose");

const habitCompletionSchema = new mongoose.Schema(
  {
    habitTemplateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HabitTemplate",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    completed: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Ensure one completion per habit per day
habitCompletionSchema.index({ habitTemplateId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("HabitCompletion", habitCompletionSchema);