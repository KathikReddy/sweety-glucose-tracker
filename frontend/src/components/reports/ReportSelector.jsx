import {
  CalendarDays,
  CalendarRange,
  Calendar,
  Check,
} from "lucide-react";

const periods = [
  {
    value: "daily",
    label: "Daily",
    description: "Selected day's readings",
    icon: CalendarDays,
  },
  {
    value: "month-to-date",
    label: "Month to date",
    description: "From month start to selected date",
    icon: CalendarRange,
  },
  {
    value: "monthly",
    label: "Previous month",
    description: "Complete previous calendar month",
    icon: Calendar,
  },
];

export default function ReportSelector({
  value,
  onChange,
}) {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {periods.map((period) => {
        const Icon = period.icon;
        const active = value === period.value;

        return (
          <button
            key={period.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(period.value)}
            className={`relative text-left rounded-2xl border p-5 transition-all duration-200 ${
              active
                ? "bg-teal-50 border-teal-500 shadow-sm"
                : "bg-white border-[#e1eae6] hover:border-teal-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`p-3 rounded-xl ${
                  active
                    ? "bg-teal-700 text-white"
                    : "bg-slate-50 text-slate-500"
                }`}
              >
                <Icon size={22} />
              </div>

              {active && (
                <div className="bg-teal-700 text-white rounded-full p-1">
                  <Check size={14} />
                </div>
              )}
            </div>

            <h3 className="font-extrabold mt-4">
              {period.label}
            </h3>

            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {period.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}