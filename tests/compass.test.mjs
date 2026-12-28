import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    registerPier
} from "../js/data/pier-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    clues
} from "../js/data/clues.js";

import {
    items
} from "../js/data/items.js";

import {
    solveCompass
} from "../js/systems/compass.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

import {
    buildMap
} from "../js/systems/island-map.js";

console.log("================================");
console.log("Compass Integration Test");
console.log("================================");

registerPier();

assert.equal(
    scenes.pier_01.hotspots.filter(
        h =>
            h.type === "move" &&
            h.target === "boat_07"
    ).length,
    1
);

console.log("PASS: Boat entrance");

assert.ok(
    scenes.boat_07.hotspots.some(
        h =>
            h.target === "pier_01" &&
            !h.conditions
    )
);

console.log("PASS: Return path");

assert.equal(
    items.star_plate.name,
    "별자리 황동판"
);

console.log("PASS: Star plate definition");

assert.ok(
    clues.boat_log.content.includes("45도")
);

console.log("PASS: Navigation record");

const state = createInitialState();

state.currentScene = "boat_07";

state.flags.pierOpened = true;

assert.equal(
    solveCompass(state, 7, 5),
    false
);

console.log("PASS: Navigation clue required");

state.discoveredClues.push("boat_log");

const answers = [];

for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
        if (
            solveCompass(
                structuredClone(state),
                i,
                j
            )
        ) {
            answers.push([i, j]);
        }
    }
}

assert.deepEqual(
    answers,
    [[7, 5]]
);

console.log("PASS: Unique compass solution");

assert.equal(
    solveCompass(
        {
            ...state,
            currentScene: "pier_01"
        },
        7,
        5
    ),
    false
);

console.log("PASS: Wrong location restriction");

assert.equal(
    solveCompass(
        {
            ...state,
            flags: {}
        },
        7,
        5
    ),
    false
);

console.log("PASS: Pier lock restriction");

assert.ok(
    solveCompass(state, 7, 5)
);

console.log("PASS: Compass solved");

assert.equal(
    solveCompass(state, 7, 5),
    false
);

console.log("PASS: Duplicate prevention");

assert.deepEqual(
    state.inventory,
    ["star_plate"]
);

console.log("PASS: Star plate acquired");

assert.equal(
    buildMap(state).groups.find(
        group => group.current
    ).id,
    "pier"
);

console.log("PASS: Map integration");

const memory = new Map();

const store = createStore({
    getItem: key => memory.get(key) ?? null,

    setItem: (key, value) =>
        memory.set(key, value)
});

store.save(state);

assert.deepEqual(
    store.load(),
    state
);

console.log("PASS: Save restoration");

console.log("--------------------------------");
console.log("Configurations tested: 64");
console.log("Valid solutions: 1");
console.log("Scenes:", Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
