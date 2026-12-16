import { motion } from "motion/react";

export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  color = "teal",
  index = 0,
}) {
  const colors = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="surface-card p-5 hover:shadow-lg hover:shadow-slate-200/50"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>

        <div className={`p-3 rounded-xl ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="text-3xl font-extrabold mt-5 tabular-nums">
        {value ?? "—"}
      </h3>

      <p className="text-xs text-slate-400 mt-2">
        {unit}
      </p>
    </motion.div>
  );
}