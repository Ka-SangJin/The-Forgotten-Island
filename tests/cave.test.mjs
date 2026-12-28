import assert from "node:assert/strict";

import "../js/data/cave-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    inspections
} from "../js/data/inspections.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    acquireRelic,
    activateRelic,
    hasRelic
} from "../js/systems/environment.js";

import {
    attemptLightPuzzle
} from "../js/systems/light-puzzle.js";

import {
    attemptSymbolPuzzle
} from "../js/systems/symbol-puzzle.js";

import {
    discoverClue,
    hasClue
} from "../js/systems/clues.js";

import {
    moveToScene
} from "../js/systems/scene.js";

console.log("================================");
console.log("Cave Integration Test");
console.log("================================");

resetGameState();

function findHotspot(location, id) {
    const hotspot = location.hotspots.find(
        hotspot => hotspot.id === id
    );

    assert.ok(
        hotspot,
        `Missing hotspot: ${id}`
    );

    return hotspot;
}

const temple = scenes.temple_01;

const entrance = findHotspot(
    temple,
    "to_cave"
);

const lockedEntrance = findHotspot(
    temple,
    "cave_path_locked"
);

assert.equal(
    isHotspotVisible(entrance),
    false
);

assert.equal(
    isHotspotVisible(lockedEntrance),
    true
);

console.log("PASS: Initial cave lock");

const lighthouse = scenes.lighthouse_03;

const dayDevice = findHotspot(
    lighthouse,
    "lighthouse_light_day"
);

const nightDevice = findHotspot(
    lighthouse,
    "lighthouse_light_device"
);

assert.equal(
    isHotspotVisible(dayDevice),
    true
);

assert.equal(
    isHotspotVisible(nightDevice),
    false
);

console.log("PASS: Daytime device");

acquireRelic("relic_sun");
acquireRelic("relic_moon");

activateRelic("relic_moon");

assert.equal(
    isHotspotVisible(dayDevice),
    false
);

assert.equal(
    isHotspotVisible(nightDevice),
    true
);

console.log("PASS: Nighttime device");

const lightResult = attemptLightPuzzle(
    "lighthouse_light",
    {
        mirror_1: "slash",
        mirror_2: "slash",
        mirror_3: "backslash"
    }
);

assert.equal(
    lightResult.success,
    true
);

assert.equal(
    isHotspotVisible(entrance),
    true
);

assert.equal(
    isHotspotVisible(lockedEntrance),
    false
);

assert.equal(
    isHotspotVisible(nightDevice),
    false
);

console.log("PASS: Lighthouse activates cave");

const signal = findHotspot(
    lighthouse,
    "read_lighthouse_signal"
);

assert.equal(
    isHotspotVisible(signal),
    true
);

assert.equal(
    discoverClue(signal.clue),
    true
);

assert.equal(
    hasClue("lighthouse_signal"),
    true
);

console.log("PASS: Lighthouse signal clue");

assert.equal(
    moveToScene("temple_01"),
    true
);

assert.equal(
    moveToScene(entrance.target),
    true
);

const lakeEntrance = findHotspot(
    scenes.cave_01,
    "to_cave_lake"
);

assert.equal(
    moveToScene(lakeEntrance.target),
    true
);

const crystalEntrance = findHotspot(
    scenes.cave_02,
    "to_crystal_room"
);

assert.equal(
    moveToScene(crystalEntrance.target),
    true
);

assert.equal(
    gameState.currentScene,
    "cave_03"
);

console.log("PASS: Cave traversal");

const crystalRoom = scenes.cave_03;

const record = findHotspot(
    crystalRoom,
    "read_crystal_record"
);

assert.equal(
    discoverClue(record.clue),
    true
);

console.log("PASS: Crystal clue");

const device = findHotspot(
    crystalRoom,
    "open_tide_device"
);

const relicHotspot = findHotspot(
    crystalRoom,
    "collect_tide_relics"
);

assert.equal(
    isHotspotVisible(device),
    true
);

assert.equal(
    isHotspotVisible(relicHotspot),
    false
);

console.log("PASS: Tide relics locked");

let result = attemptSymbolPuzzle(
    device.puzzle,
    ["sun", "sun", "sun", "sun"]
);

assert.equal(result.success, false);

assert.equal(
    isHotspotVisible(relicHotspot),
    false
);

console.log("PASS: Incorrect tide sequence");

result = attemptSymbolPuzzle(
    device.puzzle,
    ["moon", "wave", "sun", "wave"]
);

assert.equal(result.success, true);

assert.equal(
    isHotspotVisible(relicHotspot),
    true
);

assert.equal(
    isHotspotVisible(device),
    false
);

console.log("PASS: Tide seal unlocked");

for (const relicId of relicHotspot.relics) {
    acquireRelic(relicId);
}

Object.assign(
    gameState.flags,
    relicHotspot.effects.flags
);

assert.equal(
    hasRelic("relic_high_tide"),
    true
);

assert.equal(
    hasRelic("relic_low_tide"),
    true
);

assert.equal(
    gameState.acquiredRelics.length,
    4
);

assert.equal(
    isHotspotVisible(relicHotspot),
    false
);

console.log("PASS: All four relics acquired");

const stairs = inspections.stairs_detail;

const submerged = findHotspot(
    stairs,
    "inspect_water"
);

const exposed = findHotspot(
    stairs,
    "inspect_exposed_stairs"
);

assert.equal(
    isHotspotVisible(submerged),
    true
);

assert.equal(
    isHotspotVisible(exposed),
    false
);

activateRelic("relic_low_tide");

assert.equal(
    isHotspotVisible(submerged),
    false
);

assert.equal(
    isHotspotVisible(exposed),
    true
);

assert.equal(
    gameState.environment.timeOfDay,
    "night"
);

console.log("PASS: Low tide exposes stairs");

activateRelic("relic_high_tide");

assert.equal(
    isHotspotVisible(submerged),
    true
);

assert.equal(
    isHotspotVisible(exposed),
    false
);

console.log("PASS: High tide restores stairs");

resetGameState();

assert.equal(
    gameState.acquiredRelics.length,
    0
);

assert.equal(
    isHotspotVisible(entrance),
    false
);

assert.equal(
    isHotspotVisible(relicHotspot),
    false
);

console.log("PASS: State reset");

console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");