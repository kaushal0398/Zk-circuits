const assert = require("node:assert/strict");
const test = require("node:test");
const { assertWitnessCoverage } = require("./witness-coverage");

const buildCircuits = [
  ["multiplier", "multiplier.circom", "multiplier", "multiplier"],
  ["range-check", "range_check.circom", "range-check", "range_check"],
  ["merkle-membership", "merkle_membership.circom", "merkle-membership", "merkle_membership"],
];

const completeCoverage = new Set([
  "multiplier/multiplier",
  "range-check/range_check",
  "merkle-membership/merkle_membership",
]);

test("requires a successful witness for every compiled Circom circuit", () => {
  assert.deepEqual(assertWitnessCoverage(buildCircuits, completeCoverage), [
    "merkle-membership/merkle_membership",
    "multiplier/multiplier",
    "range-check/range_check",
  ]);
});

test("rejects a compiled circuit without a successful witness", () => {
  const incomplete = new Set(completeCoverage);
  incomplete.delete("range-check/range_check");

  assert.throws(
    () => assertWitnessCoverage(buildCircuits, incomplete),
    /missing successful witness coverage for: range-check\/range_check/,
  );
});

test("rejects witness coverage for a circuit absent from the build manifest", () => {
  const unexpected = new Set([...completeCoverage, "hash-preimage/hash_preimage"]);

  assert.throws(
    () => assertWitnessCoverage(buildCircuits, unexpected),
    /unexpected witness coverage for: hash-preimage\/hash_preimage/,
  );
});

test("rejects duplicate compiled circuit entries", () => {
  assert.throws(
    () => assertWitnessCoverage([...buildCircuits, buildCircuits[0]], completeCoverage),
    /build manifest contains duplicate compiled circuit entries/,
  );
});

test("rejects malformed build manifests and coverage inputs", () => {
  assert.throws(() => assertWitnessCoverage(null, completeCoverage), /build manifest must be an array/);
  assert.throws(() => assertWitnessCoverage([["only", "three", "values"]], completeCoverage), /entry 0 must contain four non-empty strings/);
  assert.throws(() => assertWitnessCoverage(buildCircuits, []), /witness coverage must be a Set/);
});
