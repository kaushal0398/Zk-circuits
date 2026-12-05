const assert = require("node:assert/strict");
const test = require("node:test");
const { assertWitnessCoverage, circuitKey } = require("./witness-coverage");

const buildCircuits = [
  ["multiplier", "multiplier.circom", "multiplier", "multiplier"],
  ["range-check", "range_check.circom", "range-check", "range_check"],
  ["merkle-membership", "merkle_membership.circom", "merkle-membership", "merkle_membership"],
];

const completeCoverage = new Set([
  circuitKey("multiplier", "multiplier"),
  circuitKey("range-check", "range_check"),
  circuitKey("merkle-membership", "merkle_membership"),
]);

test("requires a successful witness for every compiled Circom circuit", () => {
  assert.deepEqual(assertWitnessCoverage(buildCircuits, completeCoverage), [
    circuitKey("merkle-membership", "merkle_membership"),
    circuitKey("multiplier", "multiplier"),
    circuitKey("range-check", "range_check"),
  ]);
});

test("keeps directory and circuit-name boundaries distinct", () => {
  const first = circuitKey("alpha/beta", "gamma");
  const second = circuitKey("alpha", "beta/gamma");

  assert.notEqual(first, second);
  assert.deepEqual(
    assertWitnessCoverage([
      ["first", "first.circom", "alpha/beta", "gamma"],
      ["second", "second.circom", "alpha", "beta/gamma"],
    ], new Set([first, second])).length,
    2,
  );
});

test("rejects malformed witness coverage identifiers", () => {
  for (const invalid of [null, undefined, 1, {}, ""]) {
    assert.throws(
      () => assertWitnessCoverage(buildCircuits, new Set([invalid])),
      /witness coverage entries must be non-empty circuit keys/,
    );
  }
});

test("reports missing circuits with their original directory and name", () => {
  const incomplete = new Set(completeCoverage);
  incomplete.delete(circuitKey("range-check", "range_check"));
  assert.throws(
    () => assertWitnessCoverage(buildCircuits, incomplete),
    /directory="range-check" circuit="range_check"/,
  );
});

test("reports unexpected circuits with their original directory and name", () => {
  const unexpected = new Set([...completeCoverage, circuitKey("hash-preimage", "hash_preimage")]);
  assert.throws(
    () => assertWitnessCoverage(buildCircuits, unexpected),
    /directory="hash-preimage" circuit="hash_preimage"/,
  );
});

test("preserves malformed unexpected keys in diagnostics", () => {
  const unexpected = new Set([...completeCoverage, "not-json"]);
  assert.throws(
    () => assertWitnessCoverage(buildCircuits, unexpected),
    /unrecognized key="not-json"/,
  );
});

test("rejects a compiled circuit without a successful witness", () => {
  const incomplete = new Set(completeCoverage);
  incomplete.delete(circuitKey("range-check", "range_check"));

  assert.throws(
    () => assertWitnessCoverage(buildCircuits, incomplete),
    /missing successful witness coverage/,
  );
});

test("rejects witness coverage for a circuit absent from the build manifest", () => {
  const unexpected = new Set([...completeCoverage, circuitKey("hash-preimage", "hash_preimage")]);

  assert.throws(
    () => assertWitnessCoverage(buildCircuits, unexpected),
    /unexpected witness coverage/,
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

test("does not describe JSON keys with empty directory or circuit names as valid identifiers", () => {
  for (const key of ['["","circuit"]', '["directory",""]']) {
    const unexpected = new Set([...completeCoverage, key]);
    assert.throws(
      () => assertWitnessCoverage(buildCircuits, unexpected),
      (error) => error.message.includes(`unrecognized key=${JSON.stringify(key)}`),
    );
  }
});
