"use strict";

const pino = require("pino");
const { createApp } = require("./src/app");

const { app, config, store } = createApp();
const logger = pino({ name: config.appName, level: process.env.LOG_LEVEL || "info" });

const server = app.listen(config.port, "0.0.0.0", () => {
  logger.info({ port: config.port, env: config.nodeEnv }, "FullStack Web Lab Hub listening");
});

function shutdown() {
  logger.info("Shutting down lab hub cleanly");
  server.close(() => {
    store.close();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
