import { useEffect, useState } from "react";
import {
  Activity,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  Plus,
  CalendarDays,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import AppLayout from "../components/layout/AppLayout";
import StatCard from "../components/dashboard/StatCard";
import GlucoseChart from "../components/dashboard/GlucoseChart";
import DailySchedule from "../components/dashboard/DailySchedule";
import ReadingModal from "../components/readings/ReadingModal";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../services/api";
import { todayDate, formatDate } from "../utils/format";

export default function Dashboard() {
  const { user } = useAuth();

  const [date, setDate] = useState(todayDate);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [revision, setRevision] = useState(0);

  const refresh = () => setRevision((value) => value + 1);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setReport(null);

    api
      .get("/reports/daily", {
        params: { date },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setReport(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [date, revision]);

  const readings = report?.readings || [];
  const summary = report?.summary || {};

  const greeting = () => {
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        hourCycle: "h23",
      }).format(new Date())
    );

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <AppLayout title="Overview">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-teal-700 uppercase mb-2">
            Your health overview
          </p>

          <h1 className="text-3xl lg:text-4xl font-extrabold">
            {greeting()}, {user?.name?.split(" ")[0]}.
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Here is your personal glucose overview.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-[#e1eae6] rounded-xl px-4 py-3">
          <CalendarDays
            size={19}
            className="text-teal-700"
          />

          <input
            aria-label="Dashboard date"
            type="date"
            value={date}
            max={todayDate()}
            onChange={(e) =>
              setDate(e.target.value || todayDate())
            }
            className="outline-none text-sm font-semibold bg-transparent"
          />
        </div>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-pattern rounded-3xl p-7 lg:p-9 text-white relative overflow-hidden mb-7"
      >
        <div className="absolute w-80 h-80 border border-white/10 rounded-full -right-10 -top-20" />
        <div className="absolute w-96 h-96 border border-white/10 rounded-full -right-20 -top-28" />

        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-teal-200 uppercase">
              {formatDate(date)}
            </p>

            <h2 className="text-3xl lg:text-4xl font-extrabold mt-3">
              Every reading matters.
            </h2>

            <p className="text-sm text-teal-100/80 mt-3 max-w-lg leading-relaxed">
              Build a clearer picture of your glucose patterns,
              one reading at a time.
            </p>

            <button
              onClick={() => setModal({})}
              className="mt-6 bg-white text-teal-800 px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-teal-50"
            >
              <Plus size={19} />
              Add reading
            </button>
          </div>

          <HeartPulse
            size={135}
            strokeWidth={1.1}
            className="hidden md:block text-teal-200/40 mr-8"
          />
        </div>
      </motion.section>

      {loading ? (
        <div className="surface-card p-16 flex flex-col items-center justify-center gap-3 text-teal-700">
          <LoaderCircle size={30} className="animate-spin" />
          <p className="text-sm">Loading your readings...</p>
        </div>
      ) : error ? (
        <div className="surface-card p-10 text-center">
          <AlertCircle
            size={35}
            className="mx-auto text-red-500 mb-4"
          />
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <button
            onClick={refresh}
            className="primary-button mt-5"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
            <StatCard
              label="Average glucose"
              value={summary.average?.toFixed(1)}
              unit="mg/dL"
              icon={Activity}
              index={0}
            />

            <StatCard
              label="Daily readings"
              value={`${summary.count || 0}/4`}
              unit="Slots recorded"
              icon={ClipboardCheck}
              color="blue"
              index={1}
            />

            <StatCard
              label="Highest reading"
              value={summary.highest}
              unit="mg/dL"
              icon={TrendingUp}
              color="amber"
              index={2}
            />

            <StatCard
              label="Lowest reading"
              value={summary.lowest}
              unit="mg/dL"
              icon={TrendingDown}
              color="violet"
              index={3}
            />
          </div>

          <div className="grid xl:grid-cols-[1.45fr_1fr] gap-5">
            <GlucoseChart readings={readings} />

            <DailySchedule
              readings={readings}
              onEdit={(reading) => setModal({ reading })}
              onAdd={(slot) => setModal({ slot })}
            />
          </div>

          <div className="surface-card mt-6 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold">
                Understand the bigger picture
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Explore your daily and monthly glucose reports.
              </p>
            </div>

            <Link
              to="/reports"
              className="flex items-center gap-2 text-sm font-bold text-teal-700 hover:underline"
            >
              View reports
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </>
      )}

      {modal && (
        <ReadingModal
          reading={modal.reading}
          initialDate={date}
          initialSlot={modal.slot}
          onClose={() => setModal(null)}
          onSuccess={refresh}
        />
      )}
    </AppLayout>
  );
}