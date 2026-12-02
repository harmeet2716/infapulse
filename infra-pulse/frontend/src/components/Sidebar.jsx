import {
  Activity,
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  Server,
  Terminal,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "servers", label: "Servers", icon: Server },
  { id: "charts", label: "Performance", icon: BarChart3 },
  { id: "system", label: "System Info", icon: Terminal },
];

export default function Sidebar({ activeSection, onSelectSection, backendHealthy }) {
  return (
    <aside className="w-full md:w-64 shrink-0 bg-charcoal border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col justify-between">
      <div>
        <div className="px-6 py-5 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-neon/10 border border-neon/40 flex items-center justify-center">
            <Activity className="w-5 h-5 text-neon" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Infra<span className="text-neon">Pulse</span>
            </h1>
            <p className="text-xs text-zinc-400">Server Health Monitor</p>
          </div>
        </div>

        <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-neon/15 text-neon border border-neon/30"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-graphite border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden md:block p-4 border-t border-zinc-800 space-y-3">
        <div className="bg-graphite border border-zinc-800 rounded-lg p-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-zinc-400">Backend API</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                backendHealthy ? "text-neon" : "text-red-400"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendHealthy ? "bg-neon" : "bg-red-500"
                }`}
              />
              {backendHealthy ? "Connected" : "Unreachable"}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">Auto-refresh: every 5s</p>
        </div>

        <div className="space-y-1.5 text-xs">
          <p className="text-zinc-500 uppercase tracking-wider px-1 text-[10px]">
            Observability Stack
          </p>
          <a
            href="http://localhost:3001"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-2.5 py-1.5 rounded bg-graphite/60 hover:bg-graphite text-zinc-300 hover:text-neon border border-zinc-800"
          >
            <span>Grafana Dashboards</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="http://localhost:9090"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-2.5 py-1.5 rounded bg-graphite/60 hover:bg-graphite text-zinc-300 hover:text-neon border border-zinc-800"
          >
            <span>Prometheus UI</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </aside>
  );
}
