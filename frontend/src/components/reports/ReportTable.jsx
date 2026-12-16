import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import Pagination from "../ui/Pagination";
import {
  formatDate,
  slotLabel,
} from "../../utils/format";

export default function ReportTable({
  readings = [],
}) {
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    setPage(1);
  }, [readings]);

  const totalPages = Math.ceil(
    readings.length / limit
  );

  const visibleReadings = readings.slice(
    (page - 1) * limit,
    page * limit
  );

  return (
    <section className="surface-card overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-extrabold">
            Detailed measurements
          </h3>

          <p className="text-sm text-slate-400 mt-1">
            All readings within the selected period
          </p>
        </div>

        <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
          <ClipboardList size={22} />
        </div>
      </div>

      {readings.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-sm">
          No measurements available for this period.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[450px] text-left">
              <thead className="bg-[#f7faf9]">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">
                    Date
                  </th>

                  <th className="px-6 py-4">
                    Time slot
                  </th>

                  <th className="px-6 py-4 text-right">
                    Glucose level
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visibleReadings.map((reading) => (
                  <tr
                    key={reading.id}
                    className="hover:bg-teal-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap">
                      {formatDate(
                        reading.reading_date
                      )}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {reading.slot_label ||
                        slotLabel(
                          reading.time_slot
                        )}
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <span className="font-extrabold text-lg tabular-nums">
                        {reading.value}
                      </span>

                      <span className="text-xs text-slate-400 ml-2">
                        mg/dL
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            limit={limit}
            total={readings.length}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}