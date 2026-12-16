import { useEffect, useState } from "react";
import {
  Plus,
  Droplets,
  CalendarDays,
  Pencil,
  Trash2,
  Filter,
  X,
  Sunrise,
  Coffee,
  Sun,
  Moon,
  AlertCircle,
  RefreshCw,
  ClipboardList,
} from "lucide-react";
import { motion } from "motion/react";
import AppLayout from "../components/layout/AppLayout";
import ReadingModal from "../components/readings/ReadingModal";
import DeleteDialog from "../components/readings/DeleteDialog";
import Pagination from "../components/ui/Pagination";
import api, { getErrorMessage } from "../services/api";
import {
  todayDate,
  formatDate,
  slotLabel,
} from "../utils/format";

const slotStyles = {
  morning: {
    icon: Sunrise,
    color: "bg-amber-50 text-amber-700",
  },
  after_breakfast: {
    icon: Coffee,
    color: "bg-orange-50 text-orange-700",
  },
  after_lunch: {
    icon: Sun,
    color: "bg-blue-50 text-blue-700",
  },
  after_dinner: {
    icon: Moon,
    color: "bg-violet-50 text-violet-700",
  },
};

export default function Readings() {
  const [readings, setReadings] = useState([]);
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [revision, setRevision] = useState(0);

  const refresh = () =>
    setRevision((previous) => previous + 1);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const params = { page, limit };

    if (date) {
      params.date = date;
    }

    api
      .get("/readings", {
        params,
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        if (
          page > 1 &&
          page > data.pagination.totalPages
        ) {
          setPage(
            Math.max(1, data.pagination.totalPages)
          );
          return;
        }

        setReadings(data.readings);
        setPagination(data.pagination);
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
  }, [page, limit, date, revision]);

  const updateDate = (value) => {
    setDate(value);
    setPage(1);
  };

  return (
    <AppLayout title="Readings">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-teal-700 uppercase mb-2">
              Your glucose journal
            </p>

            <h1 className="text-3xl lg:text-4xl font-extrabold">
              Reading history
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Record, review and manage your glucose
              measurements.
            </p>
          </div>

          <button
            onClick={() => setModal({})}
            className="primary-button"
          >
            <Plus size={20} />
            Add reading
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div className="surface-card p-5 flex items-center gap-4">
            <div className="p-3.5 bg-teal-50 text-teal-700 rounded-2xl">
              <Droplets size={25} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                {date
                  ? "Readings on selected date"
                  : "Total recorded readings"}
              </p>

              <h2 className="text-2xl font-extrabold mt-1">
                {loading ? "—" : pagination.total}
              </h2>
            </div>
          </div>

          <div className="surface-card p-5 flex items-center gap-4">
            <div className="p-3.5 bg-blue-50 text-blue-700 rounded-2xl">
              <CalendarDays size={25} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Selected period
              </p>

              <h2 className="text-lg font-extrabold mt-1">
                {date ? formatDate(date) : "All dates"}
              </h2>
            </div>
          </div>

          <div className="surface-card p-5 flex items-center gap-4">
            <div className="p-3.5 bg-violet-50 text-violet-700 rounded-2xl">
              <ClipboardList size={25} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Daily reading slots
              </p>

              <h2 className="text-2xl font-extrabold mt-1">
                4
              </h2>
            </div>
          </div>
        </div>

        <section className="surface-card overflow-hidden">
          <div className="p-5 lg:p-6 border-b border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold">
                  Glucose records
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                  Your measurements, organized by date
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5">
                  <Filter
                    size={17}
                    className="text-teal-700"
                  />

                  <input
                    type="date"
                    aria-label="Filter readings by date"
                    value={date}
                    max={todayDate()}
                    onChange={(e) =>
                      updateDate(e.target.value)
                    }
                    className="text-sm outline-none bg-transparent"
                  />

                  {date && (
                    <button
                      aria-label="Clear date filter"
                      onClick={() => updateDate("")}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Readings per page"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white outline-none"
                >
                  <option value={10}>10 per page</option>
                  <option value={20}>20 per page</option>
                  <option value={50}>50 per page</option>
                </select>

                <button
                  aria-label="Refresh readings"
                  onClick={refresh}
                  className="p-3 border border-slate-200 rounded-xl text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                >
                  <RefreshCw
                    size={18}
                    className={
                      loading ? "animate-spin" : ""
                    }
                  />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="h-16 bg-slate-100 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="py-16 px-6 text-center">
              <AlertCircle
                size={38}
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
          ) : readings.length === 0 ? (
            <div className="py-20 px-6 text-center">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Droplets size={36} />
              </div>

              <h3 className="text-xl font-extrabold mt-5">
                No readings found
              </h3>

              <p className="text-sm text-slate-500 mt-3 max-w-sm mx-auto">
                {date
                  ? "There are no glucose readings for this date."
                  : "Start your glucose journal by adding your first reading."}
              </p>

              <button
                onClick={() => setModal({})}
                className="primary-button mt-6"
              >
                <Plus size={18} />
                Add reading
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[650px]">
                  <thead className="bg-[#f7faf9]">
                    <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4">
                        Date
                      </th>
                      <th className="px-6 py-4">
                        Time slot
                      </th>
                      <th className="px-6 py-4">
                        Glucose level
                      </th>
                      <th className="px-6 py-4 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {readings.map((reading) => {
                      const style =
                        slotStyles[reading.time_slot];

                      const Icon = style.icon;

                      return (
                        <tr
                          key={reading.id}
                          className="hover:bg-[#f8fbfa] transition-colors"
                        >
                          <td className="px-6 py-4">
                            <p className="text-sm font-semibold whitespace-nowrap">
                              {formatDate(
                                reading.reading_date
                              )}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`p-2.5 rounded-xl ${style.color}`}
                              >
                                <Icon size={18} />
                              </div>

                              <span className="text-sm font-medium whitespace-nowrap">
                                {slotLabel(
                                  reading.time_slot
                                )}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className="text-lg font-extrabold tabular-nums">
                              {reading.value}
                            </span>

                            <span className="text-xs text-slate-400 ml-2">
                              mg/dL
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                title="Edit reading"
                                aria-label={`Edit ${slotLabel(
                                  reading.time_slot
                                )} on ${reading.reading_date}`}
                                onClick={() =>
                                  setModal({ reading })
                                }
                                className="p-2.5 rounded-xl border border-slate-100 text-teal-700 hover:bg-teal-50"
                              >
                                <Pencil size={17} />
                              </button>

                              <button
                                title="Delete reading"
                                aria-label={`Delete ${slotLabel(
                                  reading.time_slot
                                )} on ${reading.reading_date}`}
                                onClick={() =>
                                  setDeleteTarget(reading)
                                }
                                className="p-2.5 rounded-xl border border-slate-100 text-red-500 hover:bg-red-50"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={page}
                limit={limit}
                total={pagination.total}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </section>
      </motion.div>

      {modal && (
        <ReadingModal
          reading={modal.reading}
          initialDate={date || todayDate()}
          onClose={() => setModal(null)}
          onSuccess={refresh}
        />
      )}

      {deleteTarget && (
        <DeleteDialog
          reading={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onSuccess={refresh}
        />
      )}
    </AppLayout>
  );
}