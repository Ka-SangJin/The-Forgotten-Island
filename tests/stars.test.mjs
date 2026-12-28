import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    registerStars
} from "../js/data/stars.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    clues
} from "../js/data/clues.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    solveStars
} from "../js/systems/stars.js";

import {
    buildMap
} from "../js/systems/island-map.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Star Projector Integration Test");
console.log("================================");

assert.ok(scenes.observatory);

console.log("PASS: Observatory registered");

registerStars();

const doors =
    scenes.lighthouse_03.hotspots.filter(
        h => h.target === "observatory"
    );

assert.equal(doors.length, 1);

console.log("PASS: Duplicate entrance prevention");

assert.equal(
    doors[0].conditions.flags.starsAligned,
    true
);

console.log("PASS: Observatory lock");

assert.ok(
    scenes.observatory.hotspots.some(
        h =>
            h.target === "lighthouse_03" &&
            !h.conditions
    )
);

console.log("PASS: Unrestricted return path");

assert.equal(
    clues.star_record.title,
    "관측자의 마지막 밤"
);

console.log("PASS: Observatory record");

const state = createInitialState();

state.currentScene = "lighthouse_03";

state.environment.timeOfDay = "night";

state.flags.lighthouseActivated = true;

state.inventory.push("star_plate");

state.selectedItem = "star_plate";

const answers = [];

for (let a = 0; a < 8; a++) {
    for (let b = 0; b < 8; b++) {
        if (
            solveStars(
                structuredClone(state),
                a,
                b
            )
        ) {
            answers.push([a, b]);
        }
    }
}

assert.equal(answers.length, 1);

console.log("PASS: Unique solution");

const win = answers[0];

for (const patch of [
    {
        currentScene: "beach_01"
    },

    {
        inventory: []
    },

    {
        selectedItem: null
    },

    {
        flags: {}
    },

    {
        environment: {
            timeOfDay: "day",
            tide: "low"
        }
    }
]) {
    assert.equal(
        solveStars(
            {
                ...structuredClone(state),
                ...patch
            },
            ...win
        ),
        false
    );
}

console.log("PASS: Location restriction");
console.log("PASS: Star plate required");
console.log("PASS: Item selection required");
console.log("PASS: Lighthouse activation required");
console.log("PASS: Night restriction");

assert.ok(
    solveStars(state, ...win)
);

console.log("PASS: Projection completed");

state.selectedItem = "star_plate";

assert.equal(
    solveStars(state, ...win),
    false
);

console.log("PASS: Duplicate prevention");

state.selectedItem = null;

state.currentScene = "observatory";

state.environment.timeOfDay = "day";

state.visitedScenes.push("observatory");

state.discoveredClues.push("star_record");

assert.equal(
    buildMap(state).groups.find(
        group => group.current
    ).id,
    "lighthouse"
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
