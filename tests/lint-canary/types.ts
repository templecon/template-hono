// expect oxlint: typescript(TS2322), typescript(no-floating-promises)
export const count: number = "text";

export function run() {
    Promise.resolve();
}
