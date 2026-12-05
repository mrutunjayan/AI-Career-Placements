import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

export default function AuthForm({ mode = "login" }) {
  const isRegister = mode === "register";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    companyName: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const change = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = async e => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = isRegister
        ? await register(form)
        : await login({
            email: form.email,
            password: form.password
          });

      const user = data.user || data;

      navigate(user.role ? `/${user.role}` : "/student");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to continue. Check your details."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="eyebrow">
        {isRegister ? "Create your account" : "Welcome back"}
      </p>

      <h1 className="mt-2 font-heading text-3xl font-extrabold">
        {isRegister ? "Start your career journey" : "Sign in to CareerAI"}
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        {isRegister
          ? "Create an account to access your career workspace."
          : "Enter your details to continue to your workspace."}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {isRegister && (
          <>
            <label className="block text-sm font-semibold">
              Full name
              <input
                className="input mt-2"
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Your full name"
                autoComplete="name"
                required
              />
            </label>

            <label className="block text-sm font-semibold">
              Account type
              <select
                className="input mt-2"
                name="role"
                value={form.role}
                onChange={change}
              >
                <option value="student">Student</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </label>

            {form.role === "recruiter" && (
              <label className="block text-sm font-semibold">
                Company name
                <input
                  className="input mt-2"
                  name="companyName"
                  value={form.companyName}
                  onChange={change}
                  placeholder="Your company"
                  autoComplete="organization"
                  required
                />
              </label>
            )}
          </>
        )}

        <label className="block text-sm font-semibold">
          Email address
          <input
            className="input mt-2"
            type="email"
            name="email"
            value={form.email}
            onChange={change}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label className="block text-sm font-semibold">
          Password
          <input
            className="input mt-2"
            type="password"
            name="password"
            value={form.password}
            onChange={change}
            placeholder="Enter your password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength="6"
            required
          />
        </label>

        {error && (
          <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button disabled={busy} className="btn-primary w-full">
          {busy
            ? "Please wait..."
            : isRegister
              ? "Create account"
              : "Sign in"}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm">
        {isRegister ? (
          <Link to="/login" className="font-semibold text-brand-600">
            Already have an account? Sign in
          </Link>
        ) : (
          <>
            <Link to="/forgot-password" className="font-semibold text-brand-600">
              Forgot password?
            </Link>
            <Link to="/register" className="text-slate-500">
              Create account
            </Link>
          </>
        )}
      </div>
    </div>
  );
}