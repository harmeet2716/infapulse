export default function MetricCard({ title, value, subtitle, percentage, icon: Icon }) {
  const hasBar = typeof percentage === "number";
  const clamped = hasBar ? Math.min(100, Math.max(0, percentage)) : 0;

  let barColor = "bg-neon";
  if (clamped >= 85) {
    barColor = "bg-red-500";
  } else if (clamped >= 65) {
    barColor = "bg-amber-400";
  }

  return (
    <div className="bg-charcoal border border-zinc-800 rounded-xl p-5 hover:border-neon/30 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-zinc-400">{title}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-graphite border border-zinc-800 flex items-center justify-center">
            <Icon className="w-4 h-4 text-neon" />
          </div>
        )}
      </div>

      <div className="text-2xl font-bold font-mono text-white tracking-tight">
        {value}
      </div>

      {subtitle && <p className="text-xs text-zinc-400 mt-1">{subtitle}</p>}

      {hasBar && (
        <div className="mt-4">
          <div className="w-full h-2 bg-obsidian rounded-full overflow-hidden border border-zinc-800">
            <div
              className={`h-full ${barColor} transition-all duration-300`}
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
