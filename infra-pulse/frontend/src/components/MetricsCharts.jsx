import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatTimeLabel(isoTimestamp) {
  if (!isoTimestamp) return "";
  const date = new Date(isoTimestamp);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function MetricsCharts({ history, latest }) {
  const chartData = history.map((item) => ({
    time: formatTimeLabel(item.timestamp),
    cpu: item.cpu_usage,
    ram: item.ram_usage,
    disk: item.disk_usage,
  }));

  const currentUsageData = latest
    ? [
        { name: "CPU", usage: latest.cpu_usage, fill: "#22ff88" },
        { name: "RAM", usage: latest.ram_usage, fill: "#38bdf8" },
        { name: "Disk", usage: latest.disk_usage, fill: "#a855f7" },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      {/* Historical CPU & RAM Usage */}
      <div className="xl:col-span-2 bg-charcoal border border-zinc-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-white">
              Historical CPU & RAM Usage
            </h2>
            <p className="text-xs text-zinc-400">
              Last {chartData.length} samples (5-second interval)
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-neon/10 text-neon border border-neon/25">
            LIVE STREAM
          </span>
        </div>

        <div className="h-72 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-zinc-500">
              Waiting for historical metric samples...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22ff88" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22ff88" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="ramGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="time"
                  stroke="#71717a"
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  stroke="#71717a"
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111318",
                    borderColor: "#27272a",
                    borderRadius: "8px",
                    color: "#f4f4f5",
                    fontSize: "12px",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="cpu"
                  name="CPU %"
                  stroke="#22ff88"
                  strokeWidth={2}
                  fill="url(#cpuGradient)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="ram"
                  name="RAM %"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#ramGradient)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Current Resource Breakdown (CPU, RAM, Disk) */}
      <div className="bg-charcoal border border-zinc-800 rounded-xl p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-white">
            Current Resource Usage
          </h2>
          <p className="text-xs text-zinc-400">CPU, RAM & Disk utilization (%)</p>
        </div>

        <div className="h-72 w-full">
          {currentUsageData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-zinc-500">
              No active server data
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentUsageData} barSize={42}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="name"
                  stroke="#71717a"
                  tick={{ fill: "#e4e4e7", fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  stroke="#71717a"
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111318",
                    borderColor: "#27272a",
                    borderRadius: "8px",
                    color: "#f4f4f5",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [`${value}%`, "Usage"]}
                />
                <Bar dataKey="usage" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  {currentUsageData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
