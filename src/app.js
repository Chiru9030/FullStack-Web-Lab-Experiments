"use strict";

const crypto = require("node:crypto");
const path = require("node:path");
const express = require("express");
const rateLimit = require("express-rate-limit");

const { loadConfig } = require("./config/runtime");
const { LabStore } = require("./config/sqliteStore");
const { COOKIE_NAME, signSession, requireLabAuth } = require("./middleware/auth");
const { exp1PostSchema, exp2UserSchema, exp7ContactSchema } = require("./middleware/validate");

function createApp(overrides = {}) {
  const config = loadConfig(overrides);
  const store = new LabStore(config.dbPath);
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "256kb" }));

  app.use(
    "/api/",
    rateLimit({
      windowMs: 60 * 1000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && config.corsOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'"
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok", service: config.appName, version: "v1.0.0" });
  });

  app.get("/readyz", (_req, res) => {
    const snap = store.listSnapshot();
    res.json({ status: "ready", counts: snap.counts });
  });

  app.post("/api/session", (req, res) => {
    if (!config.apiKey) {
      return res.status(503).json({ error: "LAB_API_KEY not configured." });
    }
    const candidate = String((req.body && req.body.apiKey) || "").trim();
    const a = Buffer.from(candidate, "utf8");
    const b = Buffer.from(config.apiKey, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: "Invalid LAB_API_KEY." });
    }
    const token = signSession(config);
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: config.nodeEnv === "production",
      maxAge: 86400 * 1000,
    });
    return res.json({ authenticated: true });
  });

  app.get("/api/experiments/snapshot", requireLabAuth(config), (_req, res) => {
    res.json(store.listSnapshot());
  });

  app.post("/api/exp1/render", requireLabAuth(config), (req, res) => {
    const parsed = exp1PostSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const saved = store.savePost(parsed.data);
    return res.status(201).json({ post: saved });
  });

  app.post("/api/exp2/users", requireLabAuth(config), (req, res) => {
    const parsed = exp2UserSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const saved = store.saveValidatedUser(parsed.data);
    return res.status(201).json({ user: saved });
  });

  app.post("/api/exp7/contacts", requireLabAuth(config), (req, res) => {
    const parsed = exp7ContactSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const saved = store.saveContact(parsed.data);
    return res.status(201).json({ contact: saved });
  });

  app.use(express.static(path.join(__dirname, "..", "public")));

  return { app, config, store };
}

module.exports = { createApp };
