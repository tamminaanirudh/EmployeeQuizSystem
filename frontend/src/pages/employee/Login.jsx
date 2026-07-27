import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ShieldCheck, Eye, EyeOff, AlertCircle } from "lucide-react";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Please enter both Employee ID/Email and Password.");
      return;
    }

    setError("");
    setSubmitting(true);
    const result = await login(identifier, password, "EMPLOYEE");
    setSubmitting(false);

    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.message || "Failed to log in.");
    }
  };

  const handleEntraIDMockLogin = async () => {
    setError("");
    setSubmitting(true);
    // Simulate Entra ID callback by logging in as John Doe
    const result = await login("john.doe@reliance.com", "password123", "EMPLOYEE");
    setSubmitting(false);

    if (result.success) {
      navigate("/dashboard");
    } else {
      setError("Failed to authenticate with Microsoft Entra ID mock.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-2xl border border-slate-800 bg-slate-900/50 p-8 backdrop-blur-xl shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white">
            Reliance KGD6
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Employee Quiz Management System
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-6 space-y-6" onSubmit={handleLoginSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-slate-300">
                Employee ID or Email
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                required
                className="mt-1 block w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200"
                placeholder="EMP101 or john.doe@reliance.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  className="block w-full rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 pr-10 text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-white"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Corporate SSO</span>
          <span className="flex-grow border-t border-slate-800"></span>
        </div>

        <div>
          <button
            type="button"
            onClick={handleEntraIDMockLogin}
            disabled={submitting}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-700 bg-slate-800/30 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition duration-200"
          >
            {/* Microsoft Minimalist SVG Icon */}
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 21 21">
              <rect x="1" y="1" width="9" height="9" fill="#f25022" />
              <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
              <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
              <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
            </svg>
            Sign in with Microsoft
          </button>
        </div>

        <div className="text-center pt-2">
          <a
            href="/admin"
            className="text-xs font-semibold text-slate-500 hover:text-blue-400 transition"
          >
            Admin Portal Access
          </a>
        </div>
      </div>
    </div>
  );
}

export default Login;