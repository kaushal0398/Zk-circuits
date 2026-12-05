function circuitKey(directory, circuitName) {
  if (typeof directory !== "string" || directory.length === 0
    || typeof circuitName !== "string" || circuitName.length === 0) {
    throw new TypeError("Circom witness circuit directory and name must be non-empty strings");
  }
  return JSON.stringify([directory, circuitName]);
}

function describeCircuitKey(key) {
  try {
    const parsed = JSON.parse(key);
    if (Array.isArray(parsed) && parsed.length === 2
      && parsed.every((value) => typeof value === "string" && value.length > 0)) {
      return `directory=${JSON.stringify(parsed[0])} circuit=${JSON.stringify(parsed[1])}`;
    }
  } catch {
    // Keep malformed identifiers visible in the validation error.
  }
  return `unrecognized key=${JSON.stringify(key)}`;
}

function assertWitnessCoverage(circuits, witnessedCircuits) {
  if (!Array.isArray(circuits)) {
    throw new TypeError("Circom build manifest must be an array");
  }
  if (!(witnessedCircuits instanceof Set)) {
    throw new TypeError("Circom witness coverage must be a Set");
  }
  for (const key of witnessedCircuits) {
    if (typeof key !== "string" || key.length === 0) {
      throw new TypeError("Circom witness coverage entries must be non-empty circuit keys");
    }
  }

  const expected = circuits.map((entry, index) => {
    if (!Array.isArray(entry) || entry.length !== 4
      || entry.some((value) => typeof value !== "string" || value.length === 0)) {
      throw new TypeError(`Circom build manifest entry ${index} must contain four non-empty strings`);
    }
    return circuitKey(entry[2], entry[3]);
  });
  const expectedSet = new Set(expected);
  if (expectedSet.size !== expected.length) {
    throw new Error("Circom build manifest contains duplicate compiled circuit entries");
  }

  const missing = expected.filter((key) => !witnessedCircuits.has(key));
  const unexpected = [...witnessedCircuits].filter((key) => !expectedSet.has(key));
  if (missing.length > 0 || unexpected.length > 0) {
    const details = [];
    if (missing.length > 0) {
      details.push(`missing successful witness coverage for: ${missing.map(describeCircuitKey).join(", ")}`);
    }
    if (unexpected.length > 0) {
      details.push(`unexpected witness coverage for: ${unexpected.map(describeCircuitKey).join(", ")}`);
    }
    throw new Error(`Circom witness coverage mismatch: ${details.join("; ")}`);
  }

  return expected.sort();
}

module.exports = { assertWitnessCoverage, circuitKey };
