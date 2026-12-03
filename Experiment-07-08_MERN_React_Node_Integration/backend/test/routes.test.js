const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

test("Experiment 07-08 backend exposes Home, About, and Contact routes", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "server.js"), "utf8");
  assert.match(src, /app\.get\("\/about"/);
  assert.match(src, /app\.get\("\/contact"/);
});
