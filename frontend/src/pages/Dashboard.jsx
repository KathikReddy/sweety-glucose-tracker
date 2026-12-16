import { useAuth } from "../context/AuthContext";
import { HeartPulse, LogOut } from "lucide-react";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="surface-card max-w-lg w-full p-10 text-center">
        <HeartPulse
          size={48}
          className="mx-auto text-teal-700 mb-5"
        />

        <h1 className="text-3xl font-extrabold">
          Welcome, {user?.name}
        </h1>

        <p className="text-slate-500 mt-3">
          Authentication is connected successfully.
          Your glucose dashboard is coming next.
        </p>

        <button
          onClick={logout}
          className="primary-button mt-6"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </main>
  );
}