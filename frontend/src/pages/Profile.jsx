import {
  UserRound,
  Mail,
  ShieldCheck,
  HeartPulse,
  LogOut,
  CalendarDays,
  Droplets,
  CheckCircle2,
  Info,
} from "lucide-react";
import { motion } from "motion/react";
import AppLayout from "../components/layout/AppLayout";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/format";

export default function Profile() {
  const { user, logout } = useAuth();

  const details = [
    {
      label: "Full name",
      value: user?.name,
      icon: UserRound,
    },
    {
      label: "Email address",
      value: user?.email,
      icon: Mail,
    },
    {
      label: "Account type",
      value: "Personal account",
      icon: ShieldCheck,
    },
    {
      label: "Glucose measurement unit",
      value: "mg/dL",
      icon: Droplets,
    },
    {
      label: "Time zone",
      value: "Asia/Kolkata (IST)",
      icon: CalendarDays,
    },
  ];

  return (
    <AppLayout title="My profile">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-7">
          <p className="text-xs font-bold tracking-[0.18em] text-teal-700 uppercase mb-2">
            Your personal workspace
          </p>

          <h1 className="text-3xl lg:text-4xl font-extrabold">
            My profile
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            View your account information and tracking preferences.
          </p>
        </div>

        <section className="auth-pattern rounded-3xl p-7 text-white relative overflow-hidden mb-6">
          <div className="absolute w-80 h-80 rounded-full border border-white/10 -right-10 -top-24" />

          <div className="relative flex flex-wrap items-center gap-5">
            <div className="w-20 h-20 rounded-3xl bg-white/15 border border-white/20 flex items-center justify-center text-3xl font-extrabold">
              {initials(user?.name)}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs text-teal-200 uppercase tracking-widest">
                Personal account
              </p>

              <h2 className="text-3xl font-extrabold mt-2 break-words">
                {user?.name}
              </h2>

              <p className="text-sm text-teal-100 mt-2 break-all">
                {user?.email}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm">
              <CheckCircle2 size={17} />
              Signed in
            </div>
          </div>
        </section>

        <div className="grid xl:grid-cols-[1.5fr_1fr] gap-6">
          <section className="surface-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
                <UserRound size={23} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold">
                  Account information
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                  Your registered account details
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {details.map((detail) => {
                const Icon = detail.icon;

                return (
                  <div
                    key={detail.label}
                    className="flex items-center gap-4 py-5"
                  >
                    <div className="bg-slate-50 text-slate-500 p-3 rounded-xl">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {detail.label}
                      </p>

                      <p className="font-semibold text-sm mt-1 break-all">
                        {detail.value || "Not available"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="space-y-6">
            <section className="surface-card p-6">
              <div className="bg-teal-50 text-teal-700 w-12 h-12 rounded-xl flex items-center justify-center">
                <ShieldCheck size={25} />
              </div>

              <h2 className="text-lg font-extrabold mt-4">
                Account security
              </h2>

              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Sweety uses authenticated access and
                account-specific glucose records.
              </p>

              <div className="space-y-4 mt-6">
                {[
                  "Password hashing",
                  "JWT authentication",
                  "Account-specific readings",
                  "Server-side input validation",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm"
                  >
                    <CheckCircle2
                      size={18}
                      className="text-teal-600 shrink-0"
                    />

                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="surface-card p-6">
              <div className="flex items-center gap-3">
                <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
                  <HeartPulse size={24} />
                </div>

                <div>
                  <h2 className="text-xl font-extrabold">
                    sweety.
                  </h2>

                  <p className="text-xs text-slate-400">
                    Personal glucose tracker
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-500 leading-relaxed mt-5">
                A simple workspace for recording glucose
                measurements, reviewing daily patterns
                and exploring historical reports.
              </p>

              <div className="flex items-start gap-2 bg-teal-50 rounded-xl p-3 mt-5">
                <Info
                  size={18}
                  className="text-teal-700 shrink-0"
                />

                <p className="text-xs text-teal-800">
                  Sweety is a tracking application, not
                  a medical diagnostic tool.
                </p>
              </div>
            </section>

            <section className="surface-card p-6">
              <h2 className="font-extrabold">
                Account session
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Sign out of your current session.
              </p>

              <button
                onClick={logout}
                className="mt-5 w-full flex items-center justify-center gap-2 border border-red-200 bg-red-50 text-red-600 rounded-xl py-3 font-semibold text-sm hover:bg-red-100 transition-colors"
              >
                <LogOut size={18} />
                Sign out
              </button>
            </section>
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}