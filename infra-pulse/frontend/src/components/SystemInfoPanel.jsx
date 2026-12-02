import { formatUptime } from "./ServerTable";

export default function SystemInfoPanel({ latest }) {
  if (!latest) {
    return (
      <div className="bg-charcoal border border-zinc-800 rounded-xl p-6 text-sm text-zinc-500">
        System information will appear once a monitoring agent sends metrics.
      </div>
    );
  }

  const rows = [
    { label: "Server ID", value: latest.server_id },
    { label: "Hostname", value: latest.hostname },
    { label: "Operating System", value: latest.os_info },
    { label: "IP Address", value: latest.ip_address },
    {
      label: "Memory Allocation",
      value: `${latest.ram_used_gb} GB / ${latest.ram_total_gb} GB (${latest.ram_usage}%)`,
    },
    {
      label: "Disk Allocation",
      value: `${latest.disk_used_gb} GB / ${latest.disk_total_gb} GB (${latest.disk_usage}%)`,
    },
    { label: "System Uptime", value: formatUptime(latest.uptime_seconds) },
    {
      label: "Last Heartbeat",
      value: new Date(latest.timestamp).toLocaleString(),
    },
  ];

  return (
    <div className="bg-charcoal border border-zinc-800 rounded-xl p-5">
      <h2 className="text-base font-semibold text-white mb-1">
        Basic System Information
      </h2>
      <p className="text-xs text-zinc-400 mb-4">
        Hardware and OS metadata reported by the selected server
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="bg-graphite border border-zinc-800 rounded-lg p-3.5"
          >
            <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">
              {row.label}
            </div>
            <div className="text-sm font-mono text-zinc-100 break-words">
              {row.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
