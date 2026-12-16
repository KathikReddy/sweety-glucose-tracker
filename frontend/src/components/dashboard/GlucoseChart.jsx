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
import { Activity } from "lucide-react";
import { TIME_SLOTS } from "../../utils/format";

export default function GlucoseChart({
  readings = [],
  daily = true,
}) {
  const gradientId = useId();

  const data = daily
    ? TIME_SLOTS.map((slot) => ({
        label: slot.short,
        value:
          readings.find(
            (reading) => reading.time_slot === slot.value
          )?.value ?? null,
      }))
    : readings.map((reading) => ({
        label: `${reading.reading_date.slice(5)} ${
          TIME_SLOTS.find(
            (slot) => slot.value === reading.time_slot
          )?.short || ""
        }`,
        value: reading.value,
      }));

  return (
    <div className="surface-card p-5 lg:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-extrabold">
            Glucose trends
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Your recorded glucose measurements
          </p>
        </div>

        <div className="bg-teal-50 p-3 rounded-xl text-teal-700">
          <Activity size={21} />
        </div>
      </div>

      {readings.length === 0 ? (
        <div className="h-[280px] flex flex-col items-center justify-center text-slate-400">
          <Activity size={38} className="mb-4" />
          <p className="font-semibold">No readings yet</p>
          <p className="text-xs mt-2">
            Add a reading to visualize your glucose.
          </p>
        </div>
      ) : (
        <div className="h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 15, right: 12, left: -15, bottom: 0 }}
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
                    stopOpacity={0.25}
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
                tick={{ fontSize: 11, fill: "#84938e" }}
                axisLine={false}
                tickLine={false}
                tickMargin={12}
                minTickGap={15}
              />

              <YAxis
                domain={[0, "auto"]}
                tick={{ fontSize: 11, fill: "#84938e" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  `${value} mg/dL`,
                  "Glucose",
                ]}
                contentStyle={{
                  borderRadius: "14px",
                  border: "1px solid #e1eae6",
                  boxShadow: "0 8px 25px #0000000d",
                }}
              />

              <Area
                type="linear"
                dataKey="value"
                stroke="#087f70"
                strokeWidth={3}
                fill={`url(#${gradientId})`}
                connectNulls={false}
                dot={{
                  r: daily ? 5 : 2,
                  fill: "#ffffff",
                  stroke: "#087f70",
                  strokeWidth: 2,
                }}
                activeDot={{ r: 7 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex justify-center items-center gap-2 mt-4 text-xs text-slate-500">
        <span className="w-3 h-3 rounded-full bg-teal-600" />
        Blood glucose (mg/dL)
      </div>
    </div>
  );
}