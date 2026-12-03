"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { once } = require("node:events");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const { createApp } = require("../src/app");

test("FullStack Web Lab Hub validates Exp-01, Exp-02 even-age rule, and Exp-07 MERN routes", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fullstack-lab-"));
  const dbPath = path.join(tmpDir, "lab.db");
  const testKey = "key-" + crypto.randomBytes(12).toString("hex");
  const testSecret = crypto.randomBytes(24).toString("hex");

  const { app, store } = createApp({
    port: 0,
    dbPath,
    apiKey: testKey,
    sessionSecret: testSecret,
    nodeEnv: "test",
  });
  const server = app.listen(0, "127.0.0.1");

  try {
    await once(server, "listening");
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    assert.equal((await fetch(`${baseUrl}/healthz`)).status, 200);
    assert.equal((await fetch(`${baseUrl}/readyz`)).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/experiments/snapshot`)).status, 401);

    const pRes = await fetch(`${baseUrl}/api/exp1/render`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": testKey },
      body: JSON.stringify({ title: "EJS Views Overview", author: "Chiru" }),
    });
    assert.equal(pRes.status, 201);

    const oddRes = await fetch(`${baseUrl}/api/exp2/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": testKey },
      body: JSON.stringify({ name: "Odd Age", age: 23, email: "oddage@woxsen.edu" }),
    });
    assert.equal(oddRes.status, 400);

    const validUserRes = await fetch(`${baseUrl}/api/exp2/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": testKey },
      body: JSON.stringify({ name: "Even Age", age: 24, email: "evenage@woxsen.edu" }),
    });
    assert.equal(validUserRes.status, 201);

    const cRes = await fetch(`${baseUrl}/api/exp7/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": testKey },
      body: JSON.stringify({ fullName: "Dr. Kannan", email: "kannan@woxsen.edu", topic: "MERN Sync" }),
    });
    assert.equal(cRes.status, 201);

    const snap = await (await fetch(`${baseUrl}/api/experiments/snapshot`, { headers: { "X-API-Key": testKey } })).json();
    assert.equal(snap.counts.posts, 1);
    assert.equal(snap.counts.users, 1);
    assert.equal(snap.counts.contacts, 1);
  } finally {
    server.closeAllConnections();
    server.close();
    store.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
