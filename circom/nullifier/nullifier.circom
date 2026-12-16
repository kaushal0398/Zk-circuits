pragma circom 2.1.6;

include "circomlib/circuits/poseidon.circom";

/// Proves knowledge of a secret whose Poseidon nullifier is scoped to a public context.
template ContextBoundNullifier() {
    signal input secret;
    signal input context;
    signal input nullifier;

    component hash = Poseidon(2);
    hash.inputs[0] <== secret;
    hash.inputs[1] <== context;
    hash.out === nullifier;
}

component main {public [context, nullifier]} = ContextBoundNullifier();
