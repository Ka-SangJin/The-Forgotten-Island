import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    balancePuzzles
} from "../js/data/balance-puzzles.js";

import {
    canChooseEnding
} from "../js/systems/finale-rule.js";

import {
    availableEndings
} from "../js/data/island-endings.js";

console.log("================================");
console.log("Finale Integration Test");
console.log("================================");

const spots = scenes.sunken_core.hotspots;

const device = spots.find(
    h => h.id === "final_balance_device"
);

assert.equal(
    device.puzzle,
    "island_balance"
);

console.log("PASS: Final balance device");

const restored = spots.find(
    h => h.id === "final_device_restored"
);

assert.equal(
    restored.conditions.flags.islandBalanceRestored,
    true
);

console.log("PASS: Restored device condition");

const state = createInitialState();

assert.equal(
    canChooseEnding(state),
    false
);

console.log("PASS: Initial ending lock");

state.currentScene = "sunken_core";

state.solvedPuzzles.push("sunken_seal");

assert.equal(
    canChooseEnding(state),
    false
);

console.log("PASS: Temple seal restriction");

Object.assign(
    state.flags,
    balancePuzzles[device.puzzle].effects.flags
);

assert.equal(
    canChooseEnding(state),
    false
);

console.log("PASS: Flag alone insufficient");

state.solvedPuzzles.push(device.puzzle);

assert.equal(
    canChooseEnding(state),
    true
);

console.log("PASS: Final puzzle unlock");

assert.equal(
    availableEndings(
        state.discoveredClues
    ).length,
    2
);

console.log("PASS: Two normal endings");

state.currentScene = "beach_01";

assert.equal(
    canChooseEnding(state),
    false
);

console.log("PASS: Wrong location restriction");

state.discoveredClues.push(
    "garden_memory",
    "boat_memory",
    "keeper_promise",
    "erased_name",
    "bell_memory",
    "sunken_departure_record",
    "sunken_core_record"
);

state.currentScene = "sunken_core";

assert.equal(
    canChooseEnding(state),
    true
);

console.log("PASS: Core chamber revisit");

assert.equal(
    availableEndings(
        state.discoveredClues
    ).length,
    3
);

console.log("PASS: True ending unlocked");

assert.equal(
    canChooseEnding(
        createInitialState()
    ),
    false
);

console.log("PASS: New game reset");

console.log("--------------------------------");
console.log("Final scene: sunken_core");
console.log("Final puzzle: island_balance");
console.log("Total endings: 3");
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
