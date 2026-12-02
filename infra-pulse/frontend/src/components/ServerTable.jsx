export function formatUptime(seconds) {
  if (typeof seconds !== "number" || Number.isNaN(seconds)) return "--";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs >= 24) {
    const days = Math.floor(hrs / 24);
    const remHours = hrs % 24;
    return `${days}d ${remHours}h ${mins}m`;
  }
  return `${hrs}h ${mins}m ${secs}s`;
}

export default function ServerTable({ servers, selectedServerId, onSelectServer }) {
  return (
    <div className="bg-charcoal border border-zinc-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Monitored Servers</h2>
          <p className="text-xs text-zinc-400">
            Click a server row to inspect its live metrics
          </p>
        </div>
        <span className="text-xs font-mono text-zinc-400">
          Total: {servers.length}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-graphite text-zinc-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Server ID</th>
              <th className="px-5 py-3">Hostname / OS</th>
              <th className="px-5 py-3">CPU</th>
              <th className="px-5 py-3">RAM</th>
              <th className="px-5 py-3">Disk</th>
              <th className="px-5 py-3">Uptime</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {servers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-zinc-500">
                  No servers reporting yet. Start the Python agent to begin monitoring.
                </td>
              </tr>
            ) : (
              servers.map((server) => {
                const isSelected = server.server_id === selectedServerId;
                const isOnline = server.status === "online";
                return (
                  <tr
                    key={server.server_id}
                    onClick={() => onSelectServer(server.server_id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? "bg-neon/5" : "hover:bg-graphite/60"
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          isOnline
                            ? "bg-neon/10 text-neon border-neon/30"
                            : "bg-red-500/10 text-red-400 border-red-500/30"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOnline ? "bg-neon" : "bg-red-500"
                          }`}
                        />
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-white font-medium">
                      {server.server_id}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-zinc-200">{server.hostname}</div>
                      <div className="text-xs text-zinc-500">{server.os_info}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-200">
                      {server.cpu_usage}%
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-200">
                      {server.ram_usage}%
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-200">
                      {server.disk_usage}%
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-300">
                      {formatUptime(server.uptime_seconds)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
