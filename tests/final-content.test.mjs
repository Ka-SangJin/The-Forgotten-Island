import assert from "node:assert/strict";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    acquireRelic
} from "../js/systems/environment.js";

import {
    moveToScene
} from "../js/systems/scene.js";

import {
    discoverClue,
    hasClue
} from "../js/systems/clues.js";

import {
    getBalancePuzzle,
    canUseBalancePuzzle,
    attemptBalancePuzzle
} from "../js/systems/balance-puzzle.js";

console.log("================================");
console.log("Final Content Integration Test");
console.log("================================");

resetGameState();

const core = scenes.sunken_core;

function getHotspot(id) {
    const hotspot = core.hotspots.find(
        entry => entry.id === id
    );

    assert.ok(
        hotspot,
        `Missing hotspot: ${id}`
    );

    return hotspot;
}

const locked = getHotspot(
    "final_device_locked"
);

const device = getHotspot(
    "final_balance_device"
);

const restored = getHotspot(
    "final_device_restored"
);

const record = getHotspot(
    "read_balance_record"
);

assert.equal(
    device.type,
    "balance-puzzle"
);

assert.equal(
    device.puzzle,
    "island_balance"
);

console.log("PASS: Final device registration");

assert.equal(
    isHotspotVisible(locked),
    true
);

assert.equal(
    isHotspotVisible(device),
    false
);

assert.equal(
    isHotspotVisible(restored),
    false
);

console.log("PASS: Initial device lock");

assert.equal(
    canUseBalancePuzzle(device.puzzle),
    false
);

console.log("PASS: Initial engine restriction");

for (const relicId of [
    "relic_sun",
    "relic_moon",
    "relic_high_tide",
    "relic_low_tide"
]) {
    acquireRelic(relicId);
}

Object.assign(gameState.flags, {
    lighthouseUnlocked: true,
    caveUnlocked: true,
    tideRelicsAcquired: true,
    gardenMemoryUnlocked: true,
    sunkenSealOpened: true
});

moveToScene("sunken_core");

assert.equal(
    isHotspotVisible(locked),
    false
);

assert.equal(
    isHotspotVisible(device),
    true
);

assert.equal(
    canUseBalancePuzzle(device.puzzle),
    true
);

console.log("PASS: Final device unlocked");

assert.equal(
    discoverClue(record.clue),
    true
);

assert.equal(
    hasClue("island_balance_record"),
    true
);

console.log("PASS: Balance mechanism clue");

const puzzle = getBalancePuzzle(
    device.puzzle
);

const wrong = attemptBalancePuzzle(
    device.puzzle,
    puzzle.initial
);

assert.equal(
    wrong.success,
    false
);

assert.equal(
    isHotspotVisible(device),
    true
);

console.log("PASS: Incorrect configuration");

const result = attemptBalancePuzzle(
    device.puzzle,
    puzzle.answer
);

assert.equal(
    result.success,
    true
);

assert.equal(
    gameState.flags.islandBalanceRestored,
    true
);

assert.equal(
    gameState.flags.finalChoiceUnlocked,
    true
);

console.log("PASS: Balance restored");

assert.equal(
    isHotspotVisible(device),
    false
);

assert.equal(
    isHotspotVisible(restored),
    true
);

console.log("PASS: Restored device visibility");

const exit = getHotspot(
    "back_to_sunken_hall"
);

assert.equal(
    isHotspotVisible(exit),
    true
);

assert.equal(
    exit.target,
    "sunken_02"
);

console.log("PASS: Exit remains available");

resetGameState();

assert.equal(
    isHotspotVisible(locked),
    true
);

assert.equal(
    isHotspotVisible(device),
    false
);

assert.equal(
    isHotspotVisible(restored),
    false
);

console.log("PASS: State reset");

console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");