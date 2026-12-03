"use strict";

function loadConfig(overrides = {}) {
  const port = Number(overrides.port ?? process.env.PORT ?? 8097);
  const originsRaw = String(
    overrides.corsOrigins ?? process.env.CORS_ORIGINS ?? "http://localhost:8097,http://127.0.0.1:8097"
  );
  return {
    appName: String(overrides.appName ?? process.env.APP_NAME ?? "fullstack-web-lab-hub"),
    nodeEnv: String(overrides.nodeEnv ?? process.env.NODE_ENV ?? "development"),
    port: Number.isFinite(port) && port > 0 && port <= 65535 ? port : 8097,
    dbPath: String(overrides.dbPath ?? process.env.DB_PATH ?? "./data/fullstack_lab.db"),
    apiKey: String(overrides.apiKey ?? process.env.LAB_API_KEY ?? "").trim(),
    sessionSecret: String(overrides.sessionSecret ?? process.env.SESSION_SECRET ?? "").trim(),
    corsOrigins: originsRaw.split(",").map((s) => s.trim()).filter(Boolean),
  };
}

module.exports = { loadConfig };
