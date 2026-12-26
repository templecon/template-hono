// expect oxlint: eslint(eqeqeq)
// The only finding is a warning, so this file also proves that warnings fail the run.
export function isOne(value: number) {
    return value == 1;
}
