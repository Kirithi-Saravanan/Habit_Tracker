import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import DashboardHeader from "./DashboardHeader";

const Dashboard = () => {
  const navigate = useNavigate();

  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState("");
  const [loading, setLoading] = useState(false);

  const token = sessionStorage.getItem("token");

  
  const today = new Date().toISOString().split("T")[0];

 
  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

 
  const fetchHabits = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:3000/api/habits`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      setHabits(data);
    } catch (err) {
      console.error("Failed to fetch habits");
    } finally {
      setLoading(false);
    }
  };

 
  const addHabit = async (e) => {
    e.preventDefault();

    if (!newHabit.trim()) return;

    try {
      setLoading(true);

      await fetch("http://localhost:3000/api/habits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newHabit,
        }),
      });

      setNewHabit("");
      fetchHabits();
    } catch (err) {
      console.error("Failed to add habit");
      setLoading(false);
    }
  };

  
  const toggleHabit = async (habitNo) => {
    try {
      setLoading(true);

      await fetch(`http://localhost:3000/api/habits/${habitNo}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchHabits();
    } catch (err) {
      console.error("Failed to toggle habit");
      setLoading(false);
    }
  };

  
  const deleteHabit = async (habitNo) => {
    try {
      setLoading(true);

      await fetch(`http://localhost:3000/api/habits/${habitNo}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchHabits();
    } catch (err) {
      console.error("Failed to delete habit");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHabits();
    }
  }, [token]);

  return (
    <>
      {/* DASHBOARD HEADER */}
      <DashboardHeader />

      {/* DASHBOARD CONTENT */}
      <div className="min-h-screen bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-1">
          Today&apos;s habits 🌞
        </h1>
        <p className="text-gray-600 mb-6">Your habits reset daily but persist forever!</p>

        {/* ADD HABIT */}
        <form onSubmit={addHabit} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Add a new habit..."
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            className="flex-1 border rounded-md px-3 py-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 disabled:opacity-60 transition-colors"
          >
            Add
          </button>
        </form>

        {/* HABIT LIST */}
        <div className="space-y-4">
          {loading && (
            <p className="text-gray-400">Loading habits...</p>
          )}

          {!loading && habits.length === 0 && (
            <p className="text-gray-500">
              No habits for today.
            </p>
          )}

          {habits.map((habit) => (
            <div
              key={habit._id}
              className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={habit.completed}
                  onChange={() => toggleHabit(habit._id)}
                  className="w-5 h-5"
                />

                <span
                  className={`text-lg ${
                    habit.completed
                      ? "line-through text-gray-400"
                      : ""
                  }`}
                >
                  {habit.title}
                </span>
              </div>

              <button
                onClick={() => deleteHabit(habit._id)}
                className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
