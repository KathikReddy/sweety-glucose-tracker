import { useId } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Activity, AlertCircle } from "lucide-react";
import { TIME_SLOTS } from "../../utils/format";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const value = payload[0].value;

  return (
    <div className="bg-white border border-teal-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-slate-500 mb-1">
        {label}
      </p>

      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-teal-600" />

        <span className="text-lg font-extrabold text-teal-800">
          {value}
        </span>

        <span className="text-xs text-slate-500">
          mg/dL
        </span>
      </div>
    </div>
  );
}

export default function GlucoseChart({
  readings = [],
  daily = true,
  chartData,
  title = "Glucose trends",
  subtitle = "Your recorded glucose measurements",
  controls,
  error,
}) {
  const gradientId = useId().replace(/:/g, "");

  const data =
    chartData ??
    (daily
      ? TIME_SLOTS.map((slot) => ({
          label: slot.short,
          value:
            readings.find(
              (reading) =>
                reading.time_slot === slot.value
            )?.value ?? null,
        }))
      : readings.map((reading) => ({
          label: `${reading.reading_date.slice(5)} ${
            TIME_SLOTS.find(
              (slot) => slot.value === reading.time_slot
            )?.short || ""
          }`,
          value: reading.value,
        })));

  const hasData = data.some(
    (item) => item.value != null
  );

  return (
    <section className="surface-card p-4 lg:p-5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-extrabold">
            {title}
          </h3>

          <p className="text-xs text-slate-500 mt-1">
            {subtitle}
          </p>
        </div>

        {controls || (
          <div className="bg-teal-50 p-2.5 rounded-xl text-teal-700">
            <Activity size={20} />
          </div>
        )}
      </div>

      {error ? (
        <div
          role="alert"
          className="h-[250px] flex flex-col items-center justify-center gap-3 text-red-600"
        >
          <AlertCircle size={30} />
          <p className="text-sm">{error}</p>
        </div>
      ) : !hasData ? (
        <div className="h-[250px] flex flex-col items-center justify-center text-slate-500">
          <div className="p-4 bg-teal-50 text-teal-700 rounded-2xl mb-3">
            <Activity size={30} />
          </div>

          <p className="font-semibold text-sm">
            No readings available
          </p>

          <p className="text-xs mt-2">
            Add readings to visualize your glucose.
          </p>
        </div>
      ) : (
        <div className="h-[250px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{
                top: 12,
                right: 10,
                left: -15,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#14b8a6"
                    stopOpacity={0.28}
                  />

                  <stop
                    offset="100%"
                    stopColor="#14b8a6"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke="#e5eeea"
              />

              <XAxis
                dataKey="label"
                tick={{
                  fontSize: 11,
                  fill: "#647873",
                }}
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                minTickGap={15}
              />

              <YAxis
                domain={[0, "auto"]}
                tick={{
                  fontSize: 11,
                  fill: "#647873",
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                content={<ChartTooltip />}
                cursor={{
                  stroke: "#99cfc4",
                  strokeDasharray: "4 4",
                }}
              />

              <Area
                type="linear"
                dataKey="value"
                stroke="#087f70"
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                connectNulls={false}
                dot={{
                  r: daily || chartData ? 4 : 2,
                  fill: "#ffffff",
                  stroke: "#087f70",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  strokeWidth: 2,
                  fill: "#087f70",
                  stroke: "#ffffff",
                }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex justify-center items-center gap-2 mt-3 text-xs text-slate-500">
        <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
        Blood glucose (mg/dL)
      </div>
    </section>
  );
}