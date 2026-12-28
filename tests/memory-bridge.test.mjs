import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { clues } from "../js/data/clues.js";

import {
    symbols,
    validSequence,
    getSequence,
    isCorrect,
    attuneBridge,
    canOperate,
    pressSymbol,
    undoSymbol,
    resetSequence,
    openMemoryBridge,
    claimSolarSigil,
    getMemoryBridgeHint
} from "../js/systems/memory-bridge.js";

import {
    memoryBridgeBackground,
    registerMemoryBridge
} from "../js/data/memory-bridge-content.js";

function state() {
    return {
        currentScene:"memory_bridge",
        environment:{
            timeOfDay:"night",
            tide:"high"
        },
        flags:{
            moonClockActivated:true,
            lunarSigilClaimed:true
        },
        inventory:["lunar_sigil"],
        selectedItem:"lunar_sigil",
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

let combinations = 0;
let solutions = [];

for (const a of symbols) {
    for (const b of symbols) {
        for (const c of symbols) {
            for (const d of symbols) {
                combinations++;

                const s = state();

                attuneBridge(s);
                s.flags.memoryBridgeSequence = [a,b,c,d];

                if (openMemoryBridge(s)) {
                    solutions.push([a,b,c,d]);
                }
            }
        }
    }
}

assert.equal(combinations,256);

assert.deepEqual(
    solutions,
    [["wave","moon","star","sun"]]
);

assert.equal(validSequence(null),false);
assert.equal(validSequence(["invalid"]),false);
assert.equal(validSequence(new Array(3)),false);
assert.equal(validSequence(["sun","sun","sun","sun","sun"]),false);

assert.equal(isCorrect(["wave","moon"]),false);
assert.equal(isCorrect(["wave","moon","star","sun"]),true);

const s = state();

assert.equal(canOperate(s),false);
assert.equal(openMemoryBridge(s),false);

s.selectedItem = null;

assert.equal(attuneBridge(s),false);

s.selectedItem = "lunar_sigil";

assert.equal(attuneBridge(s),true);
assert.equal(attuneBridge(s),false);

assert.deepEqual(s.inventory,["lunar_sigil"]);
assert.equal(s.selectedItem,null);

assert.equal(canOperate(s),true);
assert.equal(pressSymbol(s,"invalid"),false);
assert.equal(undoSymbol(s),false);

pressSymbol(s,"sun");

assert.deepEqual(getSequence(s),["sun"]);

assert.equal(undoSymbol(s),true);
assert.deepEqual(getSequence(s),[]);

pressSymbol(s,"moon");

assert.equal(resetSequence(s),true);
assert.deepEqual(getSequence(s),[]);

for (const symbol of ["wave","moon","star","sun"]) {
    assert.equal(pressSymbol(s,symbol),true);
}

assert.equal(pressSymbol(s,"sun"),false);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(
    getSequence(restored),
    ["wave","moon","star","sun"]
);

assert.equal(openMemoryBridge(restored),true);
assert.equal(openMemoryBridge(restored),false);

assert.deepEqual(
    restored.solvedPuzzles,
    ["memory_bridge_seal"]
);

assert.deepEqual(restored.inventory,["lunar_sigil"]);

assert.equal(pressSymbol(restored,"sun"),false);
assert.equal(resetSequence(restored),false);
assert.equal(undoSymbol(restored),false);

assert.ok(memoryBridgeBackground(s).endsWith(
    "memory_bridge.webp"
));

assert.ok(memoryBridgeBackground(restored).endsWith(
    "memory_bridge_open.webp"
));

const locked = state();

locked.flags.moonClockActivated = false;

assert.equal(attuneBridge(locked),false);

const elsewhere = state();

elsewhere.currentScene = "moon_clock";

assert.equal(attuneBridge(elsewhere),false);

restored.currentScene = "forgotten_home";

assert.equal(claimSolarSigil(restored),false);

restored.discoveredClues.push("archive_resident_record");

assert.equal(claimSolarSigil(restored),false);

restored.discoveredClues.push("forgotten_home_diary");

assert.equal(claimSolarSigil(restored),true);
assert.equal(claimSolarSigil(restored),false);

assert.deepEqual(
    restored.inventory,
    ["lunar_sigil","solar_sigil"]
);

const saved = JSON.parse(JSON.stringify(restored));

assert.equal(claimSolarSigil(saved),false);

assert.equal(
    saved.flags.solarSigilClaimed,
    true
);

for (const id of [
    "memory_bridge",
    "memory_archive",
    "forgotten_home"
]) {
    assert.ok(scenes[id]);
    assert.ok(fs.existsSync(scenes[id].background));
}

for (const id of [
    "memory_bridge_record",
    "archive_resident_record",
    "archive_sanctuary_record",
    "forgotten_home_diary"
]) {
    assert.ok(clues[id]);
}

assert.ok(items.solar_sigil);
assert.ok(fs.existsSync(items.solar_sigil.image));

assert.ok(fs.existsSync(
    memoryBridgeBackground(restored)
));

const path = scenes.moon_clock.hotspots.find(
    h => h.id === "moon_clock_memory_path"
);

assert.equal(path.type,"move");
assert.equal(path.target,"memory_bridge");

assert.equal(
    path.conditions.flags.lunarSigilClaimed,
    true
);

const archive = scenes.memory_bridge.hotspots.find(
    h => h.id === "enter_memory_archive"
);

assert.equal(archive.target,"memory_archive");

assert.equal(
    archive.conditions.flags.memoryBridgeOpened,
    true
);

assert.ok(scenes.memory_archive.hotspots.some(
    h => h.target === "memory_bridge"
));

assert.ok(scenes.memory_archive.hotspots.some(
    h => h.target === "forgotten_home"
));

assert.ok(scenes.forgotten_home.hotspots.some(
    h => h.target === "memory_archive"
));

const cloud = scenes.forgotten_home.hotspots.find(
    h => h.id === "forgotten_home_cloud_path"
);

assert.equal(
    cloud.conditions.flags.solarSigilClaimed,
    true
);

const count = Object.keys(scenes).length;

registerMemoryBridge(scenes);

assert.equal(Object.keys(scenes).length,count);

const h = state();

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-bridge-record"
);

h.discoveredClues.push("memory_bridge_record");

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-bridge-sigil"
);

attuneBridge(h);

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-bridge-sequence"
);

h.flags.memoryBridgeSequence = [
    "wave","moon","star","sun"
];

openMemoryBridge(h);

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-bridge-complete"
);

h.currentScene = "memory_archive";

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-archive-record"
);

h.discoveredClues.push("archive_resident_record");

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-archive-sanctuary"
);

h.discoveredClues.push("archive_sanctuary_record");

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-archive-home"
);

h.currentScene = "forgotten_home";

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-home-diary"
);

h.discoveredClues.push("forgotten_home_diary");

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-home-solar"
);

claimSolarSigil(h);

assert.equal(
    getMemoryBridgeHint(h).id,
    "exp-home-complete"
);

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

assert.ok(engine.includes("return openMemoryBridgePanel(this);"));
assert.ok(engine.includes("return collectSolarSigil(this);"));
assert.ok(engine.includes("const memoryRecords ="));

console.log("[PASS] All 256 configurations checked");
console.log("[PASS] Exactly one sequence");
console.log("[PASS] Lunar sigil attunement");
console.log("[PASS] Lunar sigil retained");
console.log("[PASS] Sequence input and undo");
console.log("[PASS] State serialization");
console.log("[PASS] Memory bridge background");
console.log("[PASS] Archive records");
console.log("[PASS] Forgotten home");
console.log("[PASS] Solar sigil prerequisites");
console.log("[PASS] Solar sigil duplicate prevention");
console.log("[PASS] Three new scenes");
console.log("[PASS] Four new clues");
console.log("[PASS] Hint integration");
console.log("[PASS] Engine integration");
console.log("Total scenes:",Object.keys(scenes).length);
console.log("[PASS] Memory bridge integration");