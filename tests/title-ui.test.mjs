import assert from "node:assert/strict";
import fs from "node:fs";

import {
    COLLECTION_KEY,
    collectionEntries,
    normalizeCollection,
    readCollection,
    unlockEnding,
    getCollectionView
} from "../js/systems/ending-collection.js";

const memory = new Map();

const storage = {
    getItem(key) {
        return memory.get(key) ?? null;
    },
    setItem(key,value) {
        memory.set(key,value);
    }
};

assert.deepEqual(readCollection(storage),[]);

assert.equal(collectionEntries.length,3);

assert.deepEqual(
    normalizeCollection([
        "release","return","return","invalid"
    ]),
    ["return","release"]
);

console.log("[PASS] Ending collection initialization");

assert.ok(
    getCollectionView(storage).every(
        e=>!e.unlocked && e.image===null
    )
);

console.log("[PASS] Ending spoiler prevention");

unlockEnding("return",storage);
unlockEnding("return",storage);

assert.deepEqual(
    readCollection(storage),
    ["return"]
);

assert.equal(
    getCollectionView(storage)
        .filter(e=>e.unlocked).length,
    1
);

console.log("[PASS] Ending unlock and deduplication");

unlockEnding("invalid",storage);

assert.deepEqual(
    readCollection(storage),
    ["return"]
);

unlockEnding("stay",storage);
unlockEnding("release",storage);

assert.equal(
    readCollection(storage).length,
    3
);

assert.ok(
    getCollectionView(storage).every(
        e=>e.unlocked && e.image
    )
);

console.log("[PASS] Complete ending collection");

memory.set(COLLECTION_KEY,"invalid-json");

assert.deepEqual(
    readCollection(storage),
    []
);

console.log("[PASS] Corrupted storage recovery");

const html = fs.readFileSync(
    "index.html","utf8"
);

const css = fs.readFileSync(
    "css/release.css","utf8"
);

const main = fs.readFileSync(
    "js/main.js","utf8"
);

const ui = fs.readFileSync(
    "js/ui/title-ui.js","utf8"
);

assert.equal(
    [...html.matchAll(/href="\.\/css\/main\.css"/g)].length,
    1
);

assert.ok(html.includes("./css/release.css"));

assert.ok(css.includes("title_background.webp"));

assert.ok(css.includes("prefers-reduced-motion"));

assert.ok(main.includes("installTitleUI();"));
assert.ok(main.includes("unlockEnding(id);"));
assert.ok(main.includes("prepareTitleAudio();"));

assert.ok(ui.includes("settings.disabled = false"));
assert.ok(ui.includes("openAudioSettings"));
assert.ok(ui.includes("credits_background.webp"));

for (const entry of collectionEntries) {
    assert.ok(fs.existsSync(entry.image));
}

assert.ok(
    fs.existsSync(
        "assets/backgrounds/title/title_background.webp"
    )
);

assert.ok(
    fs.existsSync(
        "assets/endings/credits_background.webp"
    )
);

console.log("[PASS] Title asset integration");
console.log("[PASS] Stylesheet deduplication");
console.log("[PASS] Settings integration");
console.log("[PASS] Credits integration");
console.log("[PASS] Ending persistence hook");
console.log("[PASS] Title audio hook");

console.log("ALL TESTS PASSED");