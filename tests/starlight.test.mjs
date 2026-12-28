import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { clues } from "../js/data/clues.js";

import {
    sigils,
    validRings,
    getRings,
    getInstalledSigils,
    installSigil,
    isAligned,
    canOperate,
    turnRing,
    resetRings,
    activateStarlight,
    completeLastShore,
    getStarlightHint
} from "../js/systems/starlight.js";

import {
    starlightBackground,
    registerStarlight
} from "../js/data/starlight-content.js";

function state() {
    return {
        currentScene:"starlight_sanctuary",
        environment:{
            timeOfDay:"night",
            tide:"high"
        },
        flags:{
            stellarSigilClaimed:true
        },
        inventory:[...sigils],
        selectedItem:null,
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

function installAll(s) {
    for (const id of sigils) {
        s.selectedItem = id;
        assert.equal(installSigil(s),true);
    }
}

let configurations = 0;
let solutions = [];

for (let a=0;a<8;a++) {
    for (let b=0;b<8;b++) {
        configurations++;

        const s = state();

        installAll(s);

        s.flags.starlightRings = [a,b];

        if (activateStarlight(s)) {
            solutions.push([a,b]);
        }
    }
}

assert.equal(configurations,64);
assert.deepEqual(solutions,[[2,7]]);

assert.equal(validRings(null),false);
assert.equal(validRings([1,8]),false);
assert.equal(validRings(new Array(2)),false);
assert.equal(validRings([1]),false);

assert.equal(isAligned([2,7]),true);
assert.equal(isAligned([7,2]),false);

const s = state();

assert.equal(canOperate(s),false);
assert.equal(activateStarlight(s),false);
assert.equal(installSigil(s),false);

s.selectedItem = "invalid";

assert.equal(installSigil(s),false);

s.selectedItem = "solar_sigil";

assert.equal(installSigil(s),true);
assert.equal(s.selectedItem,null);

s.selectedItem = "solar_sigil";

assert.equal(installSigil(s),false);
assert.equal(canOperate(s),false);

s.selectedItem = "lunar_sigil";

assert.equal(installSigil(s),true);
assert.equal(canOperate(s),false);

s.selectedItem = "stellar_sigil";

assert.equal(installSigil(s),true);
assert.equal(canOperate(s),true);

assert.deepEqual(
    getInstalledSigils(s),
    [...sigils]
);

assert.deepEqual(s.inventory,[...sigils]);

assert.equal(turnRing(s,-1),false);
assert.equal(turnRing(s,2),false);

turnRing(s,0);

assert.equal(resetRings(s),true);
assert.deepEqual(getRings(s),[0,0]);

for (let i=0;i<8;i++) turnRing(s,0);

assert.deepEqual(getRings(s),[0,0]);

for (let i=0;i<2;i++) turnRing(s,0);
for (let i=0;i<7;i++) turnRing(s,1);

assert.deepEqual(getRings(s),[2,7]);

const restored = JSON.parse(JSON.stringify(s));

restored.environment.timeOfDay = "day";

assert.equal(canOperate(restored),false);
assert.equal(activateStarlight(restored),false);

restored.environment.timeOfDay = "night";

assert.equal(activateStarlight(restored),true);
assert.equal(activateStarlight(restored),false);
assert.equal(turnRing(restored,0),false);
assert.equal(resetRings(restored),false);

assert.deepEqual(
    restored.solvedPuzzles,
    ["starlight_final_alignment"]
);

assert.deepEqual(restored.inventory,[...sigils]);

assert.ok(starlightBackground(s).endsWith(
    "starlight_sanctuary.webp"
));

assert.ok(starlightBackground(restored).endsWith(
    "starlight_sanctuary_activated.webp"
));

assert.equal(completeLastShore(restored),false);

restored.currentScene = "last_shore";

assert.equal(completeLastShore(restored),false);

restored.discoveredClues.push("last_shore_record");

assert.equal(completeLastShore(restored),true);
assert.equal(completeLastShore(restored),false);

assert.equal(restored.flags.lastShoreCompleted,true);
assert.equal(restored.flags.expansionCompleted,true);

const saved = JSON.parse(JSON.stringify(restored));

assert.equal(completeLastShore(saved),false);
assert.equal(saved.flags.expansionCompleted,true);

const missing = state();

missing.inventory = ["solar_sigil"];
missing.selectedItem = "lunar_sigil";

assert.equal(installSigil(missing),false);

const locked = state();

locked.flags.stellarSigilClaimed = false;
locked.selectedItem = "solar_sigil";

assert.equal(installSigil(locked),false);

const elsewhere = state();

elsewhere.currentScene = "waterfall_hideout";
elsewhere.selectedItem = "solar_sigil";

assert.equal(installSigil(elsewhere),false);

for (const id of [
    "starlight_sanctuary",
    "last_shore"
]) {
    assert.ok(scenes[id]);
    assert.ok(fs.existsSync(scenes[id].background));
}

assert.ok(clues.starlight_record);
assert.ok(clues.last_shore_record);

assert.ok(fs.existsSync(starlightBackground(restored)));

const path = scenes.waterfall_hideout.hotspots.find(
    h => h.id === "waterfall_starlight_path"
);

assert.equal(path.type,"move");
assert.equal(path.target,"starlight_sanctuary");

assert.equal(
    path.conditions.flags.stellarSigilClaimed,
    true
);

const shore = scenes.starlight_sanctuary.hotspots.find(
    h => h.id === "enter_last_shore"
);

assert.equal(shore.target,"last_shore");

assert.equal(
    shore.conditions.flags.starlightActivated,
    true
);

assert.ok(scenes.last_shore.hotspots.some(
    h => h.target === "starlight_sanctuary"
));

const finalPath = scenes.last_shore.hotspots.find(
    h => h.id === "last_shore_final_path"
);

assert.equal(
    finalPath.conditions.flags.lastShoreCompleted,
    true
);

const count = Object.keys(scenes).length;

registerStarlight(scenes);

assert.equal(Object.keys(scenes).length,count);

const h = state();

assert.equal(
    getStarlightHint(h).id,
    "exp-starlight-record"
);

h.discoveredClues.push("starlight_record");

assert.equal(
    getStarlightHint(h).id,
    "exp-starlight-sigils"
);

installAll(h);

h.environment.timeOfDay = "day";

assert.equal(
    getStarlightHint(h).id,
    "exp-starlight-night"
);

h.environment.timeOfDay = "night";

assert.equal(
    getStarlightHint(h).id,
    "exp-starlight-rings"
);

h.flags.starlightRings = [2,7];

activateStarlight(h);

assert.equal(
    getStarlightHint(h).id,
    "exp-starlight-complete"
);

h.currentScene = "last_shore";

assert.equal(
    getStarlightHint(h).id,
    "exp-last-shore-record"
);

h.discoveredClues.push("last_shore_record");

assert.equal(
    getStarlightHint(h).id,
    "exp-last-shore-memory"
);

completeLastShore(h);

assert.equal(
    getStarlightHint(h).id,
    "exp-last-shore-complete"
);

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

assert.ok(engine.includes("return openStarlightPanel(this);"));
assert.ok(engine.includes("return openLastShoreMemory(this);"));

console.log("[PASS] All 64 ring configurations");
console.log("[PASS] Unique final alignment");
console.log("[PASS] Three sigil installation");
console.log("[PASS] Sigils retained");
console.log("[PASS] Duplicate prevention");
console.log("[PASS] Night restriction");
console.log("[PASS] Ring rotation and reset");
console.log("[PASS] Starlight activation");
console.log("[PASS] Last shore access");
console.log("[PASS] Final memory prerequisites");
console.log("[PASS] Expansion completion");
console.log("[PASS] State serialization");
console.log("[PASS] Background transitions");
console.log("[PASS] Scene registration");
console.log("[PASS] Hint integration");
console.log("[PASS] Engine integration");
console.log("Total scenes:",Object.keys(scenes).length);
console.log("[PASS] Starlight integration");