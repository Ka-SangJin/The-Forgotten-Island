import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    items
} from "../js/data/items.js";

import {
    measure,
    solve
} from "../js/systems/workshop.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Workshop Integration Test");
console.log("================================");

const state = createInitialState();

function checkRoute() {
    const doors =
        scenes.village_house.hotspots.filter(
            h =>
                h.type === "move" &&
                h.target === "village_workshop"
        );

    assert.equal(
        doors.length,
        1,
        "Expected exactly one workshop door"
    );

    assert.equal(
        scenes.village_workshop.name,
        "왜가리 공방"
    );

    assert.ok(
        scenes.village_workshop.hotspots.some(
            h =>
                h.type === "move" &&
                h.target === "village_house"
        )
    );
}

checkRoute();

const villageModule =
    await import("../js/data/village-content.js");

if (
    typeof villageModule.registerVillageContent === "function" &&
    true
) {
    villageModule.registerVillageContent();

    checkRoute();
}

console.log("PASS: Workshop entrance");
console.log("PASS: Return path");
console.log("PASS: Duplicate door prevention");

assert.equal(
    items.pier_key.name,
    "선착장 열쇠"
);

console.log("PASS: Korean encoding");

const answers = [];

for (let a = 1; a <= 4; a++) {
    for (let b = 1; b <= 4; b++) {
        if (measure(a, b) === 13) {
            answers.push([a, b]);
        }
    }
}

assert.deepEqual(
    answers,
    [[2, 3]]
);

console.log("PASS: Unique solution");

assert.equal(measure(5, 1), null);

console.log("PASS: Invalid position");

state.currentScene = "village_workshop";

assert.equal(solve(state, 2, 3), false);

console.log("PASS: Missing brass heron");

state.inventory.push("brass_heron");

assert.equal(solve(state, 2, 3), false);

console.log("PASS: Item selection required");

state.selectedItem = "brass_heron";

state.currentScene = "village_house";

assert.equal(solve(state, 2, 3), false);

console.log("PASS: Wrong location restriction");

state.currentScene = "village_workshop";

assert.equal(solve(state, 1, 2), false);

console.log("PASS: Incorrect configuration");

assert.ok(solve(state, 2, 3));

console.log("PASS: Workshop puzzle solved");

state.selectedItem = "brass_heron";

assert.equal(solve(state, 2, 3), false);

console.log("PASS: Duplicate prevention");

assert.deepEqual(
    state.inventory,
    ["brass_heron", "pier_key"]
);

console.log("PASS: Pier key acquired");

const db = new Map();

const store = createStore({
    getItem: key => db.get(key) ?? null,

    setItem: (key, value) =>
        db.set(key, value)
});

store.save(state);

assert.ok(
    store.load().flags.heronAligned
);

assert.ok(
    store.load().inventory.includes("pier_key")
);

console.log("PASS: Save restoration");

console.log("--------------------------------");
console.log("Configurations tested: 16");
console.log("Valid solutions: 1");
console.log("Total scenes:", Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
