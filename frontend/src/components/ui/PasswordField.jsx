import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

export default function PasswordField({
  value,
  onChange,
  autoComplete = "current-password",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor="password"
        className="block text-sm font-semibold mb-2"
      >
        Password
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-4 text-slate-400"
        />

        <input
          id="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder="Enter your password"
          required
          className="field !pl-12 !pr-12"
        />

        <button
          type="button"
          aria-label={
            visible ? "Hide password" : "Show password"
          }
          onClick={() => setVisible(!visible)}
          className="absolute right-4 top-4 text-slate-400 hover:text-teal-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}