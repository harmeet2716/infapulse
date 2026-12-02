const API_BASE = import.meta.env.VITE_API_BASE || "";

async function fetchJson(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    throw new Error(`API error (${response.status}): ${path}`);
  }
  return response.json();
}

export function getHealth() {
  return fetchJson("/api/health");
}

export function getLatestMetrics(serverId) {
  const query = serverId ? `?server_id=${encodeURIComponent(serverId)}` : "";
  return fetchJson(`/api/metrics${query}`);
}

export function getMetricsHistory(serverId, limit = 25) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (serverId) {
    params.set("server_id", serverId);
  }
  return fetchJson(`/api/metrics/history?${params.toString()}`);
}

export function getServers() {
  return fetchJson("/api/servers");
}
