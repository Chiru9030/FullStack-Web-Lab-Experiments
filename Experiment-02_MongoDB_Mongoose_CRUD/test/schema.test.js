const assert = require("node:assert/strict");
const test = require("node:test");
const User = require("../user");

test("Experiment 02 User schema rejects odd age and validates valid record", () => {
  const valid = new User({ name: "Ananya", age: 24, email: "ananya.dev@woxsen.edu" });
  assert.equal(valid.validateSync(), undefined);

  const oddAge = new User({ name: "Test", age: 25, email: "oddage@woxsen.edu" });
  const err = oddAge.validateSync();
  assert.ok(err && err.errors && err.errors.age);
});
