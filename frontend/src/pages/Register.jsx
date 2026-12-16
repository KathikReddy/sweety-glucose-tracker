import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import AuthLayout from "../components/layout/AuthLayout";
import PasswordField from "../components/ui/PasswordField";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await register({
        ...form,
        name: form.name.trim(),
      });

      toast.success("Your Sweety account is ready!");
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
          Get started
        </span>

        <h2 className="text-4xl font-extrabold mt-3">
          Your journey starts here.
        </h2>

        <p className="text-slate-500 mt-3">
          Create your personal glucose tracking account.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-3 items-center bg-red-50 text-red-700 border border-red-100 rounded-xl p-4 mb-5 text-sm"
        >
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          {
            name: "name",
            label: "Full name",
            placeholder: "Your full name",
            type: "text",
            icon: UserRound,
            autoComplete: "name",
          },
          {
            name: "email",
            label: "Email address",
            placeholder: "you@example.com",
            type: "email",
            icon: Mail,
            autoComplete: "email",
          },
        ].map((field) => (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className="block text-sm font-semibold mb-2"
            >
              {field.label}
            </label>

            <div className="relative">
              <field.icon
                size={18}
                className="absolute left-4 top-4 text-slate-400"
              />

              <input
                id={field.name}
                type={field.type}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                value={form[field.name]}
                onChange={(e) =>
                  update(field.name, e.target.value)
                }
                required
                className="field !pl-12"
              />
            </div>
          </div>
        ))}

        <PasswordField
          value={form.password}
          onChange={(e) =>
            update("password", e.target.value)
          }
          autoComplete="new-password"
        />

        <p className="text-xs text-slate-500">
          Use at least 8 characters for your password.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="primary-button w-full"
        >
          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <>
              Create account
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-8">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-bold text-teal-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}