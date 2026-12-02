import { useCallback, useEffect, useState } from "react";
import {
  Clock,
  Cpu,
  HardDrive,
  MemoryStick,
  RefreshCw,
} from "lucide-react";
import {
  getHealth,
  getLatestMetrics,
  getMetricsHistory,
  getServers,
} from "./api/metricsApi";
import MetricCard from "./components/MetricCard";
import MetricsCharts from "./components/MetricsCharts";
import ServerTable, { formatUptime } from "./components/ServerTable";
import Sidebar from "./components/Sidebar";
import SystemInfoPanel from "./components/SystemInfoPanel";

const REFRESH_INTERVAL_MS = 5000;

export default function App() {
  const [activeSection, setActiveSection] = useState("overview");
  const [selectedServerId, setSelectedServerId] = useState("");
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [servers, setServers] = useState([]);
  const [backendHealthy, setBackendHealthy] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      const [healthRes, serversRes] = await Promise.all([
        getHealth(),
        getServers(),
      ]);

      setBackendHealthy(healthRes.status === "healthy");
      const serverList = serversRes.servers || [];
      setServers(serverList);

      const targetServerId =
        selectedServerId || (serverList[0] ? serverList[0].server_id : "");

      if (targetServerId && !selectedServerId) {
        setSelectedServerId(targetServerId);
      }

      const [latestRes, historyRes] = await Promise.all([
        getLatestMetrics(targetServerId),
        getMetricsHistory(targetServerId, 25),
      ]);

      setLatest(latestRes.available ? latestRes.data : null);
      setHistory(historyRes.data || []);
      setLastUpdated(new Date().toLocaleTimeString());
      setError("");
    } catch (err) {
      setBackendHealthy(false);
      setError(err.message || "Failed to connect to InfraPulse backend");
    } finally {
      setLoading(false);
    }
  }, [selectedServerId]);

  useEffect(() => {
    loadDashboardData();
    const timer = setInterval(loadDashboardData, REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [loadDashboardData]);

  const isServerOnline = latest?.status === "online";

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100 flex flex-col md:flex-row">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        backendHealthy={backendHealthy}
      />

      <main className="flex-1 p-5 md:p-7 overflow-y-auto space-y-6">
        {/* Top Header Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl md:text-2xl font-bold text-white">
                System Health Dashboard
              </h2>
              {latest && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    isServerOnline
                      ? "bg-neon/10 text-neon border-neon/30"
                      : "bg-red-500/10 text-red-400 border-red-500/30"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isServerOnline ? "bg-neon" : "bg-red-500"
                    }`}
                  />
                  {isServerOnline ? "Online" : "Offline"}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Real-time infrastructure telemetry • Last updated:{" "}
              <span className="font-mono text-zinc-300">
                {lastUpdated || "Syncing..."}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {servers.length > 0 && (
              <select
                value={selectedServerId}
                onChange={(e) => setSelectedServerId(e.target.value)}
                className="bg-charcoal border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-neon"
              >
                {servers.map((srv) => (
                  <option key={srv.server_id} value={srv.server_id}>
                    {srv.server_id} ({srv.status})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={loadDashboardData}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-graphite hover:bg-zinc-800 border border-zinc-700 hover:border-neon/40 text-sm text-zinc-100 transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-neon" />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-4 py-3 rounded-lg">
            {error} — Ensure the FastAPI backend is running on port 8000.
          </div>
        )}

        {loading && !latest ? (
          <div className="bg-charcoal border border-zinc-800 rounded-xl p-10 text-center text-zinc-400 text-sm">
            Loading InfraPulse telemetry...
          </div>
        ) : null}

        {/* Overview Metric Cards */}
        {(activeSection === "overview" || activeSection === "charts") && (
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              title="CPU Usage"
              value={latest ? `${latest.cpu_usage}%` : "--"}
              subtitle={latest ? `Host: ${latest.hostname}` : "No data"}
              percentage={latest?.cpu_usage}
              icon={Cpu}
            />
            <MetricCard
              title="RAM Usage"
              value={latest ? `${latest.ram_usage}%` : "--"}
              subtitle={
                latest
                  ? `${latest.ram_used_gb} GB / ${latest.ram_total_gb} GB`
                  : "No data"
              }
              percentage={latest?.ram_usage}
              icon={MemoryStick}
            />
            <MetricCard
              title="Disk Usage"
              value={latest ? `${latest.disk_usage}%` : "--"}
              subtitle={
                latest
                  ? `${latest.disk_used_gb} GB / ${latest.disk_total_gb} GB`
                  : "No data"
              }
              percentage={latest?.disk_usage}
              icon={HardDrive}
            />
            <MetricCard
              title="Server Uptime"
              value={latest ? formatUptime(latest.uptime_seconds) : "--"}
              subtitle={latest ? `Status: ${latest.status.toUpperCase()}` : "Waiting"}
              icon={Clock}
            />
          </section>
        )}

        {/* Historical & Current Usage Charts */}
        {(activeSection === "overview" || activeSection === "charts") && (
          <MetricsCharts history={history} latest={latest} />
        )}

        {/* Monitored Servers List */}
        {(activeSection === "overview" || activeSection === "servers") && (
          <ServerTable
            servers={servers}
            selectedServerId={selectedServerId}
            onSelectServer={setSelectedServerId}
          />
        )}

        {/* System Metadata */}
        {(activeSection === "overview" || activeSection === "system") && (
          <SystemInfoPanel latest={latest} />
        )}
      </main>
    </div>
  );
}
