import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  
  useEffect(() => {
    const mode = searchParams.get("mode");
    setIsLogin(mode !== "register");
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const url = isLogin
      ? "http://localhost:3000/api/auth/login"
      : "http://localhost:3000/api/auth/register";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Something went wrong");
        return;
      }

      if (isLogin) {
        sessionStorage.setItem("token", data.token);
        navigate("/dashboard");
      } else {
        alert("Registration successful 🎉 Please login.");
        navigate("/login");
      }
    } catch {
      alert("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <form
        onSubmit={handleSubmit}
        className="w-[360px] bg-white p-6 rounded-lg shadow-sm"
      >
        <h2 className="text-2xl font-semibold mb-2 text-center">
          {isLogin ? "Welcome back 👋" : "Create your account 🌱"}
        </h2>

        <p className="text-center text-gray-600 mb-5 text-sm">
          {isLogin
            ? "Log in to continue tracking your habits"
            : "Start building habits today"}
        </p>

        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-md px-3 py-2 mb-3"
        />

        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border rounded-md px-3 py-2 mb-4"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-500 text-white py-2 rounded-md hover:bg-indigo-600 disabled:opacity-60"
        >
          {loading
            ? "Please wait..."
            : isLogin
            ? "Login"
            : "Create account"}
        </button>

        <p className="text-sm text-center mt-4 text-gray-600">
          {isLogin ? "New here?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-500 hover:underline"
          >
            {isLogin ? "Create one" : "Login"}
          </button>
        </p>
      </form>
    </div>
  );
};

export default Login;
