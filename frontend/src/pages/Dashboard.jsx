import { useEffect, useState } from "react";
import {
  Activity,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  HeartPulse,
  Plus,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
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

function previousDates(date) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(`${date}T12:00:00Z`);
    day.setUTCDate(day.getUTCDate() - (6 - index));
    return day.toISOString().slice(0, 10);
  });
}

export default function Dashboard() {
  const { user } = useAuth();

  const [date, setDate] = useState(todayDate);
  const [report, setReport] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [weeklyError, setWeeklyError] = useState("");
  const [chartMode, setChartMode] = useState("daily");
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
    setWeekly([]);
    setWeeklyError("");

    const load = async () => {
      try {
        const { data } = await api.get("/reports/daily", {
          params: { date },
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setReport(data);

        try {
          const results = await Promise.all(
            previousDates(date).map(async (day) => {
              const result =
                day === date
                  ? data
                  : (
                      await api.get("/reports/daily", {
                        params: { date: day },
                        signal: controller.signal,
                      })
                    ).data;

              return {
                label: day.slice(5),
                value: result.summary.average,
              };
            })
          );

          if (!controller.signal.aborted) {
            setWeekly(results);
          }
        } catch {
          if (!controller.signal.aborted) {
            setWeeklyError("Unable to load the weekly trend.");
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => controller.abort();
  }, [date, revision]);

  const readings = report?.readings || [];
  const summary = report?.summary || {};

  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date())
  );

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  return (
    <AppLayout title="Overview">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-teal-700 uppercase mb-1">
            Your health overview
          </p>

          <h1 className="text-2xl lg:text-3xl font-extrabold">
            {greeting()}, {user?.name?.split(" ")[0]}.
          </h1>

          <p className="text-sm text-slate-500 mt-1.5">
            Here is your personal glucose overview.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            aria-label="Dashboard date"
            type="date"
            value={date}
            max={todayDate()}
            onChange={(e) =>
              setDate(e.target.value || todayDate())
            }
            className="bg-white border border-[#e1eae6] rounded-xl px-4 py-3 text-sm font-semibold outline-none"
          />

          <button
            onClick={() => setModal({})}
            className="primary-button"
          >
            <Plus size={19} />
            Add reading
          </button>
        </div>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-pattern rounded-2xl px-6 py-5 text-white relative overflow-hidden mb-5"
      >
        <div className="absolute w-64 h-64 border border-white/10 rounded-full -right-8 -top-20" />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-teal-200 font-medium">
              <CalendarDays size={15} />
              {formatDate(date)}
            </div>

            <h2 className="text-xl lg:text-2xl font-extrabold mt-2">
              Every reading matters.
            </h2>

            <p className="text-sm text-teal-100/90 mt-2">
              Small steps towards understanding your glucose patterns.
            </p>
          </div>

          <HeartPulse
            size={85}
            strokeWidth={1.2}
            className="hidden md:block text-teal-200/40 mr-5"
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <StatCard
              label="Average glucose"
              value={
                summary.average == null
                  ? null
                  : Number(summary.average).toFixed(1)
              }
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

          <div className="grid xl:grid-cols-[1.45fr_1fr] gap-4 items-start">
            <div className="min-w-0">
              <GlucoseChart
                readings={readings}
                chartData={chartMode === "weekly" ? weekly : undefined}
                title={
                  chartMode === "weekly"
                    ? "Seven-day glucose trend"
                    : "Daily glucose trend"
                }
                subtitle={
                  chartMode === "weekly"
                    ? "Daily average glucose measurements"
                    : "Measurements across your daily slots"
                }
                controls={
                  <div className="flex bg-slate-100 rounded-lg p-1">
                    {[
                      ["daily", "Daily"],
                      ["weekly", "7 days"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        aria-pressed={chartMode === value}
                        onClick={() => setChartMode(value)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                          chartMode === value
                            ? "bg-white text-teal-700 shadow-sm"
                            : "text-slate-500"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                }
                error={chartMode === "weekly" ? weeklyError : ""}
              />
            </div>

            <DailySchedule
              readings={readings}
              onEdit={(reading) => setModal({ reading })}
              onAdd={(slot) => setModal({ slot })}
            />
          </div>

          <div className="surface-card mt-5 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold">
                Understand the bigger picture
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Explore detailed daily and monthly reports.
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