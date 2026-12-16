import { useEffect, useState } from "react";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  ClipboardCheck,
  CalendarDays,
  Download,
  ChartNoAxesCombined,
  AlertCircle,
  LoaderCircle,
  Info,
} from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";

import AppLayout from "../components/layout/AppLayout";
import StatCard from "../components/dashboard/StatCard";
import GlucoseChart from "../components/dashboard/GlucoseChart";
import ReportSelector from "../components/reports/ReportSelector";
import ReportTable from "../components/reports/ReportTable";

import api, {
  getErrorMessage,
} from "../services/api";

import {
  todayDate,
  formatDate,
} from "../utils/format";

import {
  exportReport,
} from "../utils/exportReport";

const reportTitles = {
  daily: "Daily glucose report",
  "month-to-date": "Month-to-date report",
  monthly: "Previous month report",
};

export default function Reports() {
  const [type, setType] = useState("daily");
  const [date, setDate] = useState(todayDate);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setReport(null);

    api
      .get(`/reports/${type}`, {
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
  }, [type, date, revision]);

  const summary = report?.summary || {};
  const readings = report?.readings || [];

  const handleExport = () => {
    if (!readings.length) return;

    exportReport(report);
    toast.success("CSV report exported.");
  };

  return (
    <AppLayout title="Reports">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-teal-700 uppercase mb-2">
              Understand your patterns
            </p>

            <h1 className="text-3xl lg:text-4xl font-extrabold">
              Reports & analytics
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Explore your glucose measurements across
              different time periods.
            </p>
          </div>

          <button
            onClick={handleExport}
            disabled={loading || !readings.length}
            className="primary-button disabled:opacity-50"
          >
            <Download size={19} />
            Export CSV
          </button>
        </div>

        <section className="surface-card p-5 lg:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-extrabold">
                Configure report
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Choose a date and reporting period
              </p>
            </div>

            <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-4 py-3">
              <CalendarDays
                size={19}
                className="text-teal-700"
              />

              <input
                aria-label="Report date"
                type="date"
                value={date}
                max={todayDate()}
                onChange={(e) =>
                  setDate(
                    e.target.value || todayDate()
                  )
                }
                className="outline-none bg-transparent text-sm font-semibold"
              />
            </div>
          </div>

          <ReportSelector
            value={type}
            onChange={setType}
          />
        </section>

        {loading ? (
          <div className="surface-card p-16 flex flex-col items-center justify-center gap-4">
            <LoaderCircle
              size={32}
              className="animate-spin text-teal-700"
            />

            <p className="text-sm text-slate-500">
              Generating your report...
            </p>
          </div>
        ) : error ? (
          <div className="surface-card p-12 text-center">
            <AlertCircle
              size={38}
              className="text-red-500 mx-auto mb-4"
            />

            <p role="alert" className="text-red-700">
              {error}
            </p>

            <button
              onClick={() =>
                setRevision((value) => value + 1)
              }
              className="primary-button mt-5"
            >
              Try again
            </button>
          </div>
        ) : report ? (
          <>
            <section className="auth-pattern rounded-3xl p-6 lg:p-7 text-white relative overflow-hidden mb-6">
              <div className="absolute w-72 h-72 rounded-full border border-white/10 -right-10 -top-24" />

              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-teal-200">
                    Selected report
                  </p>

                  <h2 className="text-2xl lg:text-3xl font-extrabold mt-2">
                    {reportTitles[type]}
                  </h2>

                  <p className="text-sm text-teal-100 mt-3">
                    {formatDate(
                      report.dateRange.startDate
                    )}

                    {report.dateRange.startDate !==
                      report.dateRange.endDate &&
                      ` — ${formatDate(
                        report.dateRange.endDate
                      )}`}
                  </p>
                </div>

                <ChartNoAxesCombined
                  size={75}
                  strokeWidth={1.3}
                  className="hidden sm:block text-teal-200/50"
                />
              </div>
            </section>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              <StatCard
                label="Average glucose"
                value={
                  summary.average == null
                    ? null
                    : Number(
                        summary.average
                      ).toFixed(1)
                }
                unit="mg/dL"
                icon={Activity}
                index={0}
              />

              <StatCard
                label="Highest reading"
                value={summary.highest}
                unit="mg/dL"
                icon={TrendingUp}
                color="amber"
                index={1}
              />

              <StatCard
                label="Lowest reading"
                value={summary.lowest}
                unit="mg/dL"
                icon={TrendingDown}
                color="violet"
                index={2}
              />

              <StatCard
                label="Total readings"
                value={summary.count ?? 0}
                unit="Recorded measurements"
                icon={ClipboardCheck}
                color="blue"
                index={3}
              />
            </div>

            {readings.length === 0 ? (
              <div className="surface-card p-14 text-center">
                <div className="w-20 h-20 mx-auto bg-teal-50 text-teal-700 rounded-3xl flex items-center justify-center">
                  <ChartNoAxesCombined size={36} />
                </div>

                <h3 className="text-xl font-extrabold mt-5">
                  No readings for this period
                </h3>

                <p className="text-sm text-slate-500 mt-3 max-w-md mx-auto">
                  Select another date or reporting
                  period to explore your recorded
                  glucose measurements.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <GlucoseChart
                  readings={readings}
                  daily={type === "daily"}
                />

                <ReportTable readings={readings} />
              </div>
            )}

            <div className="mt-6 flex items-start gap-3 bg-teal-50 border border-teal-100 rounded-2xl p-4">
              <Info
                size={20}
                className="text-teal-700 shrink-0"
              />

              <p className="text-xs text-teal-800 leading-relaxed">
                These reports summarize your recorded
                measurements. They are intended for
                personal tracking and are not a
                medical diagnosis or treatment
                recommendation.
              </p>
            </div>
          </>
        ) : null}
      </motion.div>
    </AppLayout>
  );
}