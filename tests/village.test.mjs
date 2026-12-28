import assert from "node:assert/strict";

import "../js/data/village-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    inspections
} from "../js/data/inspections.js";

import {
    resetGameState
} from "../js/core/state.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    acquireRelic,
    activateRelic
} from "../js/systems/environment.js";

import {
    getClue,
    discoverClue,
    getClueCount
} from "../js/systems/clues.js";

console.log("================================");
console.log("Village Content Test");
console.log("================================");

resetGameState();

const square = scenes.village_02;

const dayHotspot = square.hotspots.find(
    hotspot => hotspot.id === "inspect_square_day"
);

const nightHotspot = square.hotspots.find(
    hotspot => hotspot.id === "inspect_square_night"
);

assert.ok(dayHotspot);
assert.ok(nightHotspot);

console.log("PASS: Square hotspots");

assert.equal(
    isHotspotVisible(dayHotspot),
    true
);

assert.equal(
    isHotspotVisible(nightHotspot),
    false
);

console.log("PASS: Day visibility");

acquireRelic("relic_moon");
acquireRelic("relic_sun");

activateRelic("relic_moon");

assert.equal(
    isHotspotVisible(dayHotspot),
    false
);

assert.equal(
    isHotspotVisible(nightHotspot),
    true
);

console.log("PASS: Night visibility");

assert.equal(
    discoverClue(nightHotspot.clue),
    true
);

assert.equal(getClueCount(), 1);

console.log("PASS: Night clue discovery");

activateRelic("relic_sun");

assert.equal(
    isHotspotVisible(nightHotspot),
    false
);

assert.equal(getClueCount(), 1);

console.log("PASS: Clue retained after transition");

assert.ok(
    inspections.archive_desk_detail
);

console.log("PASS: Archive inspection");

const locations = [
    ...Object.values(scenes),
    ...Object.values(inspections)
];

let clueHotspots = 0;

for (const location of locations) {
    for (const hotspot of location.hotspots) {
        if (hotspot.type === "clue") {
            assert.ok(
                getClue(hotspot.clue),
                `Invalid clue: ${hotspot.clue}`
            );

            clueHotspots++;
        }

        if (hotspot.type === "zoom") {
            assert.ok(
                inspections[hotspot.target],
                `Invalid inspection: ${hotspot.target}`
            );
        }
    }
}

assert.equal(clueHotspots, 4);

console.log("PASS: Clue references");

resetGameState();

assert.equal(getClueCount(), 0);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Clue hotspots:", clueHotspots);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");