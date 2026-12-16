import {
  HeartPulse,
  LayoutDashboard,
  Droplets,
  ChartNoAxesCombined,
  UserRound,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { initials } from "../../utils/format";

const navigation = [
  {
    label: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Readings",
    path: "/readings",
    icon: Droplets,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
  {
    label: "My profile",
    path: "/profile",
    icon: UserRound,
  },
];

export default function AppLayout({ children, title }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f8f7]">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 w-[250px] bg-white border-r border-[#e1eae6] z-50 flex flex-col transition-transform duration-300 ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="p-7 flex items-center gap-3">
          <div className="bg-teal-700 text-white p-3 rounded-2xl shadow-lg shadow-teal-700/15">
            <HeartPulse size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-teal-800">
              sweety.
            </h1>
            <p className="text-[9px] tracking-[0.18em] text-slate-400">
              GLUCOSE TRACKER
            </p>
          </div>

          <button
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden ml-auto"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 mt-8">
          <p className="text-[10px] font-bold tracking-[0.18em] text-slate-400 px-3 mb-4">
            WORKSPACE
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold ${
                    isActive
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-500 hover:bg-slate-50 hover:text-teal-700"
                  }`
                }
              >
                <item.icon size={20} />
                <span className="flex-1">
                  {item.label}
                </span>
                <ChevronRight size={14} />
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="bg-[#f0f8f5] rounded-2xl p-4 mb-5">
            <ShieldCheck
              size={24}
              className="text-teal-700 mb-3"
            />
            <h3 className="font-bold text-sm">
              Your personal space
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              Your readings are linked to your personal account.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                {initials(user?.name)}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-400">
                  Personal account
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-3 text-sm font-semibold text-slate-500 hover:text-red-600 px-3 py-3 w-full rounded-xl hover:bg-red-50"
            >
              <LogOut size={19} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:ml-[250px]">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-[#e1eae6] px-5 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs text-slate-400">
                Workspace / {title}
              </p>
              <h2 className="font-bold text-lg">
                {title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">
                {user?.name}
              </p>
              <p className="text-xs text-slate-400">
                Personal workspace
              </p>
            </div>

            <div className="w-10 h-10 bg-teal-100 text-teal-800 rounded-full flex items-center justify-center font-bold">
              {initials(user?.name)}
            </div>
          </div>
        </header>

        <main className="max-w-[1600px] mx-auto p-5 lg:p-8">
          {children}

          <footer className="mt-10 border-t border-[#e1eae6] py-5 text-xs text-slate-400 flex flex-wrap justify-between gap-2">
            <span>Sweety · Personal glucose tracker</span>
            <span>For tracking, not medical diagnosis.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}