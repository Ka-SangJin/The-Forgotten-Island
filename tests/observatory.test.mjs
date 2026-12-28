import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { clues } from "../js/data/clues.js";

import {
    aligned,
    validRings,
    getRings,
    canOperate,
    installDisc,
    turnRing,
    resetRings,
    activateObservatory,
    getObservatoryHint
} from "../js/systems/observatory.js";

import {
    observatoryBackground,
    registerObservatory
} from "../js/data/observatory-content.js";

function state() {
    return {
        currentScene: "valley_observatory",
        environment: {
            timeOfDay: "night",
            tide: "low"
        },
        flags: {
            greenhouseBloomed: true
        },
        inventory: ["astronomical_disc"],
        selectedItem: "astronomical_disc",
        solvedPuzzles: [],
        discoveredClues: []
    };
}

let combinations = 0;
let solutions = 0;

for (let a = 0; a < 6; a++) {
    for (let b = 0; b < 6; b++) {
        for (let c = 0; c < 6; c++) {
            combinations++;
            if (aligned([a,b,c])) solutions++;
        }
    }
}

assert.equal(combinations, 216);
assert.equal(solutions, 1);
assert.equal(aligned([1,2,3]), true);

assert.equal(validRings([6,0,0]), false);
assert.equal(validRings([0,0]), false);
assert.equal(validRings([0,1.5,2]), false);

const s = state();

assert.equal(canOperate(s), false);
assert.equal(installDisc(s), true);
assert.equal(installDisc(s), false);
assert.equal(s.inventory.includes("astronomical_disc"), false);
assert.equal(s.selectedItem, null);
assert.equal(canOperate(s), true);

assert.equal(activateObservatory(s), false);

s.environment.timeOfDay = "day";
assert.equal(canOperate(s), false);
assert.equal(turnRing(s, 0), false);
assert.equal(activateObservatory(s), false);

assert.ok(observatoryBackground(s).endsWith(
    "valley_observatory.webp"
));

s.environment.timeOfDay = "night";

assert.ok(observatoryBackground(s).endsWith(
    "valley_observatory_night.webp"
));

assert.equal(turnRing(s, -1), false);
assert.equal(turnRing(s, 3), false);

for (let i = 0; i < 6; i++) turnRing(s, 0);
assert.deepEqual(getRings(s), [0,0,0]);

turnRing(s, 0);
turnRing(s, 1);
turnRing(s, 1);
turnRing(s, 2);
turnRing(s, 2);
turnRing(s, 2);

assert.deepEqual(getRings(s), [1,2,3]);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(getRings(restored), [1,2,3]);
assert.equal(activateObservatory(restored), true);
assert.equal(activateObservatory(restored), false);
assert.equal(restored.flags.observatoryActivated, true);
assert.deepEqual(restored.solvedPuzzles, ["valley_alignment"]);

restored.environment.timeOfDay = "day";

assert.ok(observatoryBackground(restored).endsWith(
    "valley_observatory_activated.webp"
));

assert.equal(resetRings(restored), false);

const r = state();
installDisc(r);
turnRing(r, 0);
assert.equal(resetRings(r), true);
assert.deepEqual(getRings(r), [0,0,0]);

assert.ok(items.astronomical_disc);
assert.ok(clues.observatory_record);
assert.ok(scenes.valley_observatory);

assert.ok(fs.existsSync(items.astronomical_disc.image));

assert.ok(scenes.mist_greenhouse.hotspots.some(
    h => h.target === "valley_observatory"
));

assert.ok(scenes.valley_observatory.hotspots.some(
    h => h.target === "mist_greenhouse"
));

registerObservatory(scenes);

assert.equal(scenes.mist_greenhouse.hotspots.filter(
    h => h.id === "enter_valley_observatory"
).length, 1);

const h = state();
const before = JSON.stringify(h);

assert.equal(
    getObservatoryHint(h).id,
    "exp-observatory-record"
);

assert.equal(JSON.stringify(h), before);

h.discoveredClues.push("observatory_record");

assert.equal(
    getObservatoryHint(h).id,
    "exp-observatory-disc"
);

installDisc(h);
h.environment.timeOfDay = "day";

assert.equal(
    getObservatoryHint(h).id,
    "exp-observatory-night"
);

h.environment.timeOfDay = "night";

assert.equal(
    getObservatoryHint(h).id,
    "exp-observatory-rings"
);

console.log("[PASS] All 216 combinations checked");
console.log("[PASS] Exactly one solution");
console.log("[PASS] Day/night restrictions");
console.log("[PASS] Disc installation");
console.log("[PASS] State serialization");
console.log("[PASS] Scene and hint integration");
console.log("[PASS] Observatory tests");