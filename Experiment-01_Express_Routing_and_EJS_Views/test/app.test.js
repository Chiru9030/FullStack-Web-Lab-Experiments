const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const app = require("../server");

test("Experiment 01 Express app serves root and rendered EJS users page", async () => {
  const server = app.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const base = `http://127.0.0.1:${server.address().port}`;
    const r1 = await fetch(`${base}/`);
    assert.equal(r1.status, 200);
    const r2 = await fetch(`${base}/users`);
    assert.equal(r2.status, 200);
    const html = await r2.text();
    assert.match(html, /Chiru|hello/i);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
