import {
  Sunrise,
  Coffee,
  Sun,
  Moon,
  Pencil,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { TIME_SLOTS } from "../../utils/format";

const icons = [Sunrise, Coffee, Sun, Moon];

export default function DailySchedule({
  readings,
  onEdit,
  onAdd,
}) {
  return (
    <div className="surface-card p-5 lg:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-extrabold">
            Daily schedule
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Your four daily reading slots
          </p>
        </div>

        <span className="text-xs font-bold bg-teal-50 text-teal-700 px-3 py-2 rounded-full">
          {readings.length}/4
        </span>
      </div>

      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-5">
        <div
          className="h-full bg-teal-600 rounded-full transition-all duration-500"
          style={{
            width: `${(readings.length / 4) * 100}%`,
          }}
        />
      </div>

      <div className="divide-y divide-slate-100">
        {TIME_SLOTS.map((slot, index) => {
          const Icon = icons[index];

          const reading = readings.find(
            (item) => item.time_slot === slot.value
          );

          return (
            <div
              key={slot.value}
              className="flex items-center gap-3 py-5"
            >
              <div className="bg-[#f0f8f5] p-3 rounded-xl text-teal-700">
                <Icon size={21} />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold">
                  {slot.label}
                </p>

                <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                  {reading && (
                    <CheckCircle2
                      size={12}
                      className="text-teal-600"
                    />
                  )}

                  {reading ? "Recorded" : "Not recorded"}
                </p>
              </div>

              {reading && (
                <div className="text-right">
                  <p className="text-lg font-extrabold">
                    {reading.value}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    mg/dL
                  </p>
                </div>
              )}

              <button
                aria-label={
                  reading
                    ? `Edit ${slot.label}`
                    : `Add ${slot.label}`
                }
                onClick={() =>
                  reading
                    ? onEdit(reading)
                    : onAdd(slot.value)
                }
                className="p-2.5 border border-slate-100 rounded-xl text-teal-700 hover:bg-teal-50"
              >
                {reading ? (
                  <Pencil size={16} />
                ) : (
                  <Plus size={18} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}