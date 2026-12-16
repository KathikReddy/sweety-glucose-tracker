import { motion, useReducedMotion } from "motion/react";

export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  color = "teal",
  index = 0,
}) {
  const reducedMotion = useReducedMotion();

  const colors = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: reducedMotion ? 0 : index * 0.05,
      }}
      className="surface-card p-4 min-w-0 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          {label}
        </p>

        <div
          className={`p-2.5 rounded-xl shrink-0 ${colors[color] || colors.teal}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <h3 className="text-2xl lg:text-3xl font-extrabold mt-2 tabular-nums">
        {value ?? "—"}
      </h3>

      <p className="text-xs text-slate-500 mt-1">
        {unit}
      </p>
    </motion.div>
  );
}