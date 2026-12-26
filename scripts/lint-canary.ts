// Fails when a linter goes quiet: when it stops reporting problems it should
// catch, for example because a plugin no longer loads after an update.
// Every file in tests/lint-canary is broken on purpose. Its first line names
// the linter to run and the rules that linter must report.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const directory = "tests/lint-canary";

/** Lint commands. The ignore flags reach files that the normal lint run skips. */
const commands = new Map([
    ["oxlint", "oxlint --no-ignore=config --format json"],
]);

/**
 * Lints one broken file and lists what the linter failed to report.
 * @param file Path to the file, relative to the repository root.
 * @returns One message per problem; empty when the linter works.
 */
function check(file: string): string[] {
    const header = /expect (\w+): (.+?)(?: -->)?$/mu.exec(
        readFileSync(file, "utf8")
    );
    const command = commands.get(header?.[1] ?? "");
    const rules = header?.[2]?.split(", ") ?? [];
    if (!command || rules.length === 0) {
        return ["the first line must be `expect <linter>: <rule>, <rule>`"];
    }

    // Package scripts put node_modules/.bin on PATH.
    const result = spawnSync(`${command} ${file}`, {
        shell: true,
        encoding: "utf8",
    });
    const problems = rules
        .filter((rule) => !result.stdout.includes(`"${rule}"`))
        .map((rule) => `${rule} was not reported`);
    if (result.status === 0) problems.push("the linter exited with success");
    if (problems.length > 0 && result.stderr) problems.push(result.stderr);
    return problems;
}

const files = readdirSync(directory).map((name) => `${directory}/${name}`);
if (files.length === 0) throw new Error(`${directory} has no files`);

for (const file of files) {
    const problems = check(file);
    if (problems.length > 0) process.exitCode = 1;
    console.log(`${problems.length > 0 ? "FAIL" : "ok"} ${file}`);
    for (const problem of problems) console.log(`  ${problem}`);
}
