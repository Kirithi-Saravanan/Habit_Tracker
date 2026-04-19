import { useState } from "react";

const GoalModal = ({ isOpen, onClose, habit, onSave }) => {
  const [goalType, setGoalType] = useState("completion_rate");
  const [targetValue, setTargetValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!targetValue) return;
    
    onSave({
      habitId: habit._id,
      goalType,
      targetValue: parseInt(targetValue)
    });
    
    setTargetValue("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Set Goal for {habit?.title}</h3>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Goal Type</label>
            <select
              value={goalType}
              onChange={(e) => setGoalType(e.target.value)}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="completion_rate">Completion Rate (%)</option>
              <option value="streak">Streak (days)</option>
              <option value="weekly_count">Weekly Count</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Target Value</label>
            <input
              type="number"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              placeholder={
                goalType === "completion_rate" ? "80" :
                goalType === "streak" ? "14" : "5"
              }
              className="w-full border rounded-md px-3 py-2"
              required
            />
          </div>
          
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-colors"
            >
              Set Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoalModal;