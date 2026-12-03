"use strict";

const crypto = require("node:crypto");

const COOKIE_NAME = "lab_hub_session";

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of String(header).split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function getSecret(config) {
  return config.sessionSecret || config.apiKey;
}

function signSession(config) {
  const sec = getSecret(config);
  if (!sec) return null;
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 86400 }), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", sec).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySession(token, config) {
  const sec = getSecret(config);
  if (!sec || !token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".", 2);
  const expected = crypto.createHmac("sha256", sec).update(payload).digest("base64url");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const obj = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof obj.exp === "number" && obj.exp >= Math.floor(Date.now() / 1000);
  } catch (err) {
    return false;
  }
}

function requireLabAuth(config) {
  return (req, res, next) => {
    if (!config.apiKey) {
      return res.status(503).json({ error: "LAB_API_KEY must be configured." });
    }
    const headerKey = req.headers["x-api-key"];
    if (headerKey) {
      const a = Buffer.from(String(headerKey).trim(), "utf8");
      const b = Buffer.from(config.apiKey, "utf8");
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
    }
    const cookies = parseCookies(req.headers.cookie);
    if (verifySession(cookies[COOKIE_NAME], config)) return next();
    return res.status(401).json({ error: "Valid X-API-Key header or session cookie required." });
  };
}

module.exports = { COOKIE_NAME, signSession, requireLabAuth };
