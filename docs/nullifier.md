# Context-bound nullifier

The Noir example in `noir/nullifier` proves knowledge of a private secret whose
Poseidon-derived nullifier matches a public value in a particular public
context.

## Statement

- Private input: `secret`
- Public inputs: `context` and `nullifier`
- Constraint: `Poseidon([secret, context]) == nullifier`

Including the context scopes the nullifier to an application, protocol, or
action domain. The same secret therefore produces different nullifiers when
used with different contexts. Within one context, the deterministic nullifier
can identify repeated use without revealing the secret.

## Tests

The Noir package tests:
- acceptance of a correctly derived nullifier;
- rejection of an incorrect nullifier;
- rejection of a nullifier derived for a different context; and
- distinct outputs for the same secret across two contexts.

Run it with:

```sh
cd noir/nullifier
nargo check
nargo test
```

## Security notes

This is an educational primitive, not a complete anonymous-voting or
double-spend-prevention protocol. A production design must define canonical
context encoding, secret generation and storage, domain separation, replay
semantics, public-input handling, and verifier integration. Do not use a
low-entropy secret: the public deterministic hash may permit offline guessing.
A nullifier prevents repeat use only when the consuming application enforces
uniqueness for the relevant context.

## Circom counterpart

The matching Circom implementation is in `circom/nullifier/nullifier.circom`.
It uses circomlib's BN254 `Poseidon(2)` with the same input order:
private `secret`, then public `context`. Its public interface is ordered
as `context`, then `nullifier`, matching the Noir package.

The Circom witness suite checks a valid nullifier, rejects an incorrect value,
and rejects replaying a nullifier under a different context. Run the full suite
with:

```sh
cd circom
npm install
npm test
```
