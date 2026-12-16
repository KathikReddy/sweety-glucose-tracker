import { HeartPulse, ShieldCheck, Activity } from "lucide-react";
import { motion } from "motion/react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
} from "recharts";

const chartData = [
  { value: 98 },
  { value: 132 },
  { value: 115 },
  { value: 156 },
  { value: 128 },
  { value: 138 },
];

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-white">
      <section className="auth-pattern hidden lg:flex relative overflow-hidden flex-col justify-between p-12 xl:p-16 text-white">
        <div className="absolute w-[420px] h-[420px] border border-white/10 rounded-full -right-32 -top-32" />
        <div className="absolute w-[550px] h-[550px] border border-white/10 rounded-full -right-44 -top-44" />

        <div className="relative flex items-center gap-3">
          <div className="bg-white/15 p-3 rounded-2xl">
            <HeartPulse size={30} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold">
              sweety.
            </h1>
            <p className="text-[10px] tracking-[0.25em] text-teal-100">
              GLUCOSE TRACKER
            </p>
          </div>
        </div>

        <div className="relative max-w-xl my-12">
          <div className="inline-flex items-center gap-2 border border-white/20 bg-white/10 rounded-full px-4 py-2 text-sm mb-6">
            <Activity size={15} />
            Your daily wellness companion
          </div>

          <h2 className="text-5xl xl:text-6xl font-extrabold leading-[1.15]">
            Small readings.
            <br />
            <span className="text-teal-200">
              Better understanding.
            </span>
          </h2>

          <p className="text-teal-100/80 text-lg leading-relaxed mt-6 max-w-md">
            A simpler way to record your glucose,
            discover daily patterns and keep your
            health information organized.
          </p>

          <div className="floating-card bg-white rounded-3xl p-6 mt-10 max-w-sm text-slate-800 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Daily average
              </p>
              <div className="p-2 bg-teal-50 rounded-xl text-teal-700">
                <Activity size={20} />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-extrabold">
                128.5
              </h3>
              <span className="text-slate-400 text-sm">
                mg/dL
              </span>
            </div>

            <div className="h-24 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="authGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#14b8a6"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="100%"
                        stopColor="#14b8a6"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#0d9488"
                    strokeWidth={3}
                    fill="url(#authGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <p className="text-xs text-slate-500 mt-2">
              Illustrative glucose data
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-teal-100/80">
          <ShieldCheck size={18} />
          Personal accounts. Private readings.
        </div>
      </section>

      <main className="flex flex-col items-center justify-center px-6 py-10 sm:px-12">
        <div className="lg:hidden flex items-center gap-2 text-teal-700 mb-10">
          <HeartPulse size={30} />
          <h1 className="text-3xl font-extrabold">
            sweety.
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md"
        >
          {children}
        </motion.div>

        <p className="text-xs text-slate-400 mt-12 text-center">
          Sweety · Personal glucose tracking
          <br />
          Not a substitute for professional medical advice.
        </p>
      </main>
    </div>
  );
}