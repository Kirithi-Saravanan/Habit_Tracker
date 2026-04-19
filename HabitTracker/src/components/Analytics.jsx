import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import DashboardHeader from "./DashboardHeader";
import GoalModal from "./GoalModal";

const Analytics = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [days, setDays] = useState(30);
  const [goalModal, setGoalModal] = useState({ isOpen: false, habit: null });

  const token = sessionStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `http://localhost:3000/api/habits/analytics?days=${days}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      setAnalyticsData(data);
    } catch (err) {
      console.error("Failed to fetch analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleSetGoal = async (goalData) => {
    try {
      await fetch("http://localhost:3000/api/habits/goals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(goalData),
      });
      fetchAnalytics();
    } catch (err) {
      console.error("Failed to set goal");
    }
  };

  useEffect(() => {
    if (token) {
      fetchAnalytics();
    }
  }, [token, days]);

  const getStreakColor = (streak) => {
    if (streak >= 30) return "text-purple-600";
    if (streak >= 14) return "text-green-600";
    if (streak >= 7) return "text-blue-600";
    if (streak >= 3) return "text-yellow-600";
    return "text-gray-600";
  };

  const getCompletionColor = (rate) => {
    if (rate >= 90) return "bg-green-500";
    if (rate >= 70) return "bg-blue-500";
    if (rate >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getTrendEmoji = (trend) => {
    switch (trend) {
      case "excellent": return "🏆";
      case "good": return "👍";
      case "needs_attention": return "⚠️";
      default: return "📊";
    }
  };

  if (loading) {
    return (
      <>
        <DashboardHeader />
        <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
          <p className="text-gray-400">Loading analytics...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <DashboardHeader />
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold mb-1">Analytics 📊</h1>
              <p className="text-gray-600">Track your habit progress and insights</p>
            </div>
            <select
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>

          {!analyticsData && (
            <p className="text-gray-500">No analytics data available.</p>
          )}

          {analyticsData && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-indigo-600">{analyticsData.summary.totalHabits}</div>
                  <div className="text-sm text-gray-500">Total Habits</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-green-600">{analyticsData.summary.totalCompletions}</div>
                  <div className="text-sm text-gray-500">Total Completions</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-blue-600">{analyticsData.summary.averageCompletionRate}%</div>
                  <div className="text-sm text-gray-500">Average Rate</div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-2xl font-bold text-purple-600">{analyticsData.summary.bestDay}</div>
                  <div className="text-sm text-gray-500">Best Day</div>
                </div>
              </div>

              {/* Weekly Performance */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold mb-4">📅 Weekly Performance</h3>
                <div className="space-y-3">
                  {Object.entries(analyticsData.weeklyPerformance).map(([day, data]) => (
                    <div key={day} className="flex items-center gap-4">
                      <div className="w-20 text-sm font-medium">{day}</div>
                      <div className="flex-1 bg-gray-200 rounded-full h-4">
                        <div
                          className={`h-4 rounded-full ${getCompletionColor(data.rate)}`}
                          style={{ width: `${data.rate}%` }}
                        ></div>
                      </div>
                      <div className="w-12 text-sm font-medium">{data.rate}%</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Time Analysis */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold mb-4">⏰ Time Patterns</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(analyticsData.timeAnalysis).map(([period, data]) => (
                    <div key={period} className="text-center">
                      <div className="text-lg font-semibold capitalize">{period}</div>
                      <div className="text-2xl font-bold text-indigo-600">{data.rate}%</div>
                      <div className="text-sm text-gray-500">{data.completed} completions</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Habit Comparison */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold mb-4">🏆 Habit Rankings</h3>
                <div className="space-y-3">
                  {analyticsData.habitComparison.map((habit) => (
                    <div key={habit.habitId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="text-lg font-bold text-gray-500">#{habit.rank}</div>
                        <div className="text-lg">{getTrendEmoji(habit.trend)}</div>
                        <div className="font-medium">{habit.title}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-600">{habit.completionRate}% completion</div>
                        <div className="text-sm text-gray-600">{habit.currentStreak} day streak</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Individual Habit Analytics with Goals */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">🎯 Habit Details & Goals</h3>
                {analyticsData.habits.map((habit) => (
                  <div key={habit.habitId} className="bg-white p-6 rounded-lg shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <h4 className="text-lg font-semibold">{habit.title}</h4>
                        <button
                          onClick={() => setGoalModal({ isOpen: true, habit })}
                          className="px-3 py-1 text-xs bg-indigo-100 text-indigo-600 rounded-full hover:bg-indigo-200 transition-colors"
                        >
                          Set Goal
                        </button>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getStreakColor(habit.currentStreak)}`}>
                          {habit.currentStreak}
                        </div>
                        <div className="text-sm text-gray-500">day streak</div>
                      </div>
                    </div>

                    {/* Goals Display */}
                    {habit.goals && habit.goals.length > 0 && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm font-medium text-blue-800 mb-2">Active Goals:</div>
                        {habit.goals.map((goal) => (
                          <div key={goal._id} className="text-sm text-blue-700">
                            {goal.goalType === 'completion_rate' && `Target: ${goal.targetValue}% completion rate`}
                            {goal.goalType === 'streak' && `Target: ${goal.targetValue} day streak`}
                            {goal.goalType === 'weekly_count' && `Target: ${goal.targetValue} times per week`}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-500">Completion Rate</div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getCompletionColor(habit.completionRate)}`}
                              style={{ width: `${habit.completionRate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{habit.completionRate}%</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Total Completions</div>
                        <div className="text-xl font-semibold">{habit.totalCompletions}</div>
                      </div>
                    </div>

                    {habit.lastCompleted && (
                      <div className="mt-3 text-sm text-gray-500">
                        Last completed: {new Date(habit.lastCompleted).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <GoalModal
        isOpen={goalModal.isOpen}
        habit={goalModal.habit}
        onClose={() => setGoalModal({ isOpen: false, habit: null })}
        onSave={handleSetGoal}
      />
    </>
  );
};

export default Analytics;