import { useNavigate } from "react-router";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="flex justify-between items-center px-8 py-4">
        <h1 className="text-xl font-semibold">🌱 Habito</h1>
        <div className="space-x-3">
          <button
            onClick={() => navigate("/login")}
            className="text-gray-700 hover:text-black px-3 py-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/login?mode=register")}
            className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-colors"
          >
            Register
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center text-center px-6">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-bold mb-3">
            Small habits. Big change ✨
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto mb-6">
            Track your daily habits, stay consistent, and feel proud of yourself
            every day.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-colors"
          >
            Start tracking
          </button>
        </div>
      </main>

      <footer className="text-center text-gray-500 text-sm py-4">
        Made for me 💙
      </footer>
    </div>
  );
};

export default Home;


