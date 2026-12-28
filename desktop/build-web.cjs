const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "web-release");

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const folder of ["assets", "js", "css"]) {
    fs.cpSync(
        path.join(root, folder),
        path.join(output, folder),
        { recursive: true }
    );
}

for (const file of [
    "index.html",
    "manifest.webmanifest",
    "sw.js"
]) {
    fs.copyFileSync(
        path.join(root, file),
        path.join(output, file)
    );
}

function walk(directory) {
    return fs.readdirSync(directory, {
        withFileTypes: true
    }).flatMap(entry => {
        const full = path.join(directory, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
    });
}

const files = walk(output)
    .filter(file => file !== path.join(output, "sw.js"))
    .sort();

const hash = crypto.createHash("sha256");

for (const file of files) {
    hash.update(
        path.relative(output, file)
            .split(path.sep).join("/")
    );
    hash.update(fs.readFileSync(file));
}

const workerPath = path.join(output, "sw.js");
let worker = fs.readFileSync(workerPath, "utf8");

hash.update(worker);

const version = "forgotten-island-" +
    hash.digest("hex").slice(0, 16);

const resources = [
    "./",
    ...files.map(file =>
        "./" + path.relative(output, file)
            .split(path.sep).join("/")
    )
];

const cachePattern = /const CACHE_NAME = "[^"]+";/;
const resourcesPattern = /const RESOURCES = \[[^\r\n]*\];/;

if (
    !cachePattern.test(worker) ||
    !resourcesPattern.test(worker)
) {
    throw new Error("Service worker format mismatch");
}

worker = worker.replace(
    cachePattern,
    `const CACHE_NAME = "${version}";`
);

worker = worker.replace(
    resourcesPattern,
    `const RESOURCES = ${JSON.stringify(resources)};`
);

fs.writeFileSync(workerPath, worker);

console.log("[PASS] Web release generated");
console.log("Cache version:", version);
console.log("Cached resources:", resources.length);
console.log("Output:", output);