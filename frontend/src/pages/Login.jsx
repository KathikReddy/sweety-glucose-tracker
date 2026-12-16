import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  LoaderCircle,
  FlaskConical,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "../components/layout/AuthLayout";
import PasswordField from "../components/ui/PasswordField";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signIn = async (credentials) => {
    setError("");
    setLoading(true);

    try {
      await login(credentials);
      toast.success("Welcome to Sweety!");
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    signIn({ email, password });
  };

  const demoLogin = () => {
    signIn({
      email: "demo@sweety.example",
      password: "SweetyDemo123",
    });
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
          Your personal dashboard
        </span>

        <h2 className="text-4xl font-extrabold mt-3">
          Welcome back.
        </h2>

        <p className="text-slate-500 mt-3">
          Sign in to continue your glucose tracking journey.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 text-red-700 border border-red-100 p-4 rounded-xl mb-5 text-sm"
        >
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-semibold mb-2"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-4 text-slate-400"
            />

            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field !pl-12"
            />
          </div>
        </div>

        <PasswordField
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading}
          className="primary-button w-full"
        >
          {loading ? (
            <LoaderCircle className="animate-spin" size={20} />
          ) : (
            <>
              Sign in
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <div className="flex items-center gap-4 my-7">
        <div className="h-px bg-slate-200 flex-1" />
        <span className="text-xs text-slate-400">
          OR EXPLORE
        </span>
        <div className="h-px bg-slate-200 flex-1" />
      </div>

      <button
        onClick={demoLogin}
        disabled={loading}
        className="w-full border border-teal-200 bg-teal-50/60 rounded-xl p-4 flex items-center justify-center gap-3 font-semibold text-teal-800 hover:bg-teal-100"
      >
        <FlaskConical size={19} />
        Try demo account
      </button>

      <p className="text-xs text-slate-400 text-center mt-3">
        Explore Sweety with fictional sample readings.
      </p>

      <p className="text-center text-sm text-slate-500 mt-8">
        New to Sweety?{" "}
        <Link
          to="/register"
          className="font-bold text-teal-700 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}