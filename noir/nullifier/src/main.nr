use poseidon::poseidon::bn254::hash_2;

/// Proves knowledge of a secret-derived nullifier scoped to a public context.
///
/// The context should identify the application or action domain. Reusing the
/// same secret in different contexts produces independently scoped nullifiers.
fn main(secret: Field, context: pub Field, nullifier: pub Field) {
    assert(hash_2([secret, context]) == nullifier);
}

#[test]
fn accepts_matching_context_bound_nullifier() {
    let secret = 42;
    let context = 7;
    let nullifier = hash_2([secret, context]);

    main(secret, context, nullifier);
}

#[test(should_fail)]
fn rejects_incorrect_nullifier() {
    main(42, 7, 123456);
}

#[test(should_fail)]
fn rejects_nullifier_from_another_context() {
    let secret = 42;
    let original_context = 7;
    let other_context = 8;
    let nullifier = hash_2([secret, original_context]);

    main(secret, other_context, nullifier);
}

#[test]
fn same_secret_has_distinct_nullifiers_across_contexts() {
    let secret = 42;
    let first_nullifier = hash_2([secret, 7]);
    let second_nullifier = hash_2([secret, 8]);

    assert(first_nullifier != second_nullifier);
}
