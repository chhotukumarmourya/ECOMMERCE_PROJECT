import { useState } from "react";
import { useNavigate, Link } from "react-router";

function Signup() {
  const BASE = import.meta.env.VITE_DJANGO_BASE_URL;
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (form.password !== form.password2) {
      setMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE}/api/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (response.ok) {
        setMsg("Account created! Redirecting to login...");
        setTimeout(() => navigate("/login"), 800);
      } else {
        setMsg(Object.values(data).flat().join(" ") || "Signup failed.");
        setLoading(false);
      }
    } catch (error) {
      console.error("Signup error:", error);
      setMsg("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  const fields = [
    { name: "username", type: "text", placeholder: "Username" },
    { name: "email", type: "email", placeholder: "Email" },
    { name: "password", type: "password", placeholder: "Password" },
    { name: "password2", type: "password", placeholder: "Confirm Password" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Sign up</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          {fields.map((field) => (
            <input
              key={field.name}
              {...field}
              value={form[field.name]}
              onChange={handleChange}
              required
              className="w-full p-2 border rounded"
            />
          ))}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50"
          >
            {loading ? "Creating..." : "Sign up"}
          </button>
        </form>

        {msg && <p className="mt-4 text-sm">{msg}</p>}

        <div className="mt-4 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;