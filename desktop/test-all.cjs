const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");

const tests = fs.readdirSync(
    path.join(root, "tests")
).filter(name => name.endsWith(".test.mjs"));

let passed = 0;
let failed = 0;

for (const test of tests) {
    const result = spawnSync(
        process.execPath,
        [path.join(root, "tests", test)],
        {
            cwd: root,
            encoding: "utf8"
        }
    );

    if (result.status === 0) {
        passed++;
        console.log("[PASS]", test);
    } else {
        failed++;
        console.error("[FAIL]", test);
        console.error(result.stdout || "");
        console.error(result.stderr || "");
    }
}

console.log("\n========================================");
console.log("Total test files :", tests.length);
console.log("Passed           :", passed);
console.log("Failed           :", failed);
console.log("========================================");

process.exitCode = failed ? 1 : 0;