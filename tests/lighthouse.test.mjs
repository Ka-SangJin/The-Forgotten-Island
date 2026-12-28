import assert from "node:assert/strict";

import "../js/data/lighthouse-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    attemptSymbolPuzzle
} from "../js/systems/symbol-puzzle.js";

console.log("================================");
console.log("Lighthouse Integration Test");
console.log("================================");

resetGameState();

const square = scenes.village_02;

const device = square.hotspots.find(
    hotspot =>
        hotspot.id === "lighthouse_symbol_device"
);

const entrance = square.hotspots.find(
    hotspot =>
        hotspot.id === "to_lighthouse"
);

const solvedDevice = square.hotspots.find(
    hotspot =>
        hotspot.id === "lighthouse_device_solved"
);

assert.ok(device);
assert.ok(entrance);
assert.ok(solvedDevice);

console.log("PASS: Village device");

assert.equal(
    isHotspotVisible(device),
    true
);

assert.equal(
    isHotspotVisible(entrance),
    false
);

assert.equal(
    isHotspotVisible(solvedDevice),
    false
);

console.log("PASS: Initial gate lock");

let result = attemptSymbolPuzzle(
    "village_lighthouse_gate",
    ["sun", "sun", "sun", "sun"]
);

assert.equal(result.success, false);

assert.equal(
    isHotspotVisible(entrance),
    false
);

console.log("PASS: Incorrect answer");

result = attemptSymbolPuzzle(
    "village_lighthouse_gate",
    ["moon", "sun", "wave", "moon"]
);

assert.equal(result.success, true);

assert.equal(
    gameState.flags.lighthouseUnlocked,
    true
);

assert.equal(
    isHotspotVisible(entrance),
    true
);

assert.equal(
    isHotspotVisible(device),
    false
);

assert.equal(
    isHotspotVisible(solvedDevice),
    true
);

console.log("PASS: Gate unlocked");

for (const sceneId of [
    "lighthouse_01",
    "lighthouse_02",
    "lighthouse_03"
]) {
    assert.ok(scenes[sceneId]);

    for (const hotspot of scenes[sceneId].hotspots) {
        if (hotspot.type === "move") {
            assert.ok(
                scenes[hotspot.target]
            );
        }

        assert.ok(
            hotspot.x >= 0 &&
            hotspot.y >= 0 &&
            hotspot.width > 0 &&
            hotspot.height > 0 &&
            hotspot.x + hotspot.width <= 100 &&
            hotspot.y + hotspot.height <= 100
        );
    }
}

console.log("PASS: Lighthouse connections");

const top = scenes.lighthouse_03;

const day = top.hotspots.find(
    hotspot =>
        hotspot.id === "inspect_day_horizon"
);

const night = top.hotspots.find(
    hotspot =>
        hotspot.id === "inspect_night_horizon"
);

assert.equal(
    isHotspotVisible(day),
    true
);

assert.equal(
    isHotspotVisible(night),
    false
);

gameState.environment.timeOfDay = "night";

assert.equal(
    isHotspotVisible(day),
    false
);

assert.equal(
    isHotspotVisible(night),
    true
);

assert.ok(top.backgroundNight);

console.log("PASS: Night environment");

resetGameState();

assert.equal(
    isHotspotVisible(entrance),
    false
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log(
    "Total scenes:",
    Object.keys(scenes).length
);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");