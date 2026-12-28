import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Save System Test");
console.log("================================");

const map = new Map();

const db = createStore({
    getItem: key => map.get(key) ?? null,

    setItem: (key, value) =>
        map.set(key, value)
});

assert.equal(db.load(), null);

console.log("PASS: Empty save");

const state = createInitialState();

db.save(state);

assert.deepEqual(db.load(), state);

console.log("PASS: Initial save");

state.currentScene = "sunken_core";

state.environment = {
    timeOfDay: "night",
    tide: "low"
};

state.solvedPuzzles.push("island_balance");

state.discoveredClues.push("garden_memory");

state.flags.islandBalanceRestored = true;

state.inventory.push("test_item");

state.acquiredRelics.push("relic_moon");

db.save(state);

assert.deepEqual(db.load(), state);

console.log("PASS: Scene restoration");
console.log("PASS: Environment restoration");
console.log("PASS: Inventory restoration");
console.log("PASS: Puzzle restoration");
console.log("PASS: Clue restoration");
console.log("PASS: Relic restoration");
console.log("PASS: Flag restoration");

db.finish("release");

assert.ok(db.earned("release"));

console.log("PASS: Ending achievement");

db.save(createInitialState());

assert.ok(db.earned("release"));

console.log("PASS: Ending retained after new game");

map.set("tfi.progress.v1", "broken");

assert.deepEqual(db.load(), state);

console.log("PASS: Corrupted save recovery");

assert.throws(() =>
    db.save({
        ...state,
        currentScene: "missing"
    })
);

console.log("PASS: Invalid scene rejection");

assert.throws(() =>
    db.save({
        ...state,
        version: 999
    })
);

console.log("PASS: Invalid version rejection");

assert.deepEqual(db.load(), state);

console.log("PASS: Backup integrity");

console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
