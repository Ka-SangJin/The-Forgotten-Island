import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    items
} from "../js/data/items.js";

import {
    clues
} from "../js/data/clues.js";

import {
    registerSeventh
} from "../js/data/seventh.js";

import {
    gameState as state,
    resetGameState
} from "../js/core/state.js";

import {
    checkConditions
} from "../js/systems/conditions.js";

import {
    revealSeventh
} from "../js/systems/seventh.js";

import {
    buildMap
} from "../js/systems/island-map.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Seventh Pillar Integration Test");
console.log("================================");

assert.ok(scenes.garden_seventh);

console.log("PASS: Seventh pillar registration");

registerSeventh();

const hotspots = scenes.garden_02.hotspots;

const paths = hotspots.filter(
    h => [
        "seventh_high",
        "seventh_trace",
        "to_seventh"
    ].includes(h.id)
);

assert.equal(paths.length, 3);

console.log("PASS: Duplicate prevention");

assert.ok(
    hotspots.some(
        h => h.id === "to_sunken_temple"
    )
);

console.log("PASS: Existing temple route preserved");

const visible = () =>
    paths.filter(
        h => checkConditions(h.conditions)
    ).map(h => h.id);

state.currentScene = "garden_02";

state.inventory.push("star_print");

state.selectedItem = "star_print";

assert.deepEqual(
    visible(),
    ["seventh_high"]
);

assert.equal(
    revealSeventh(state),
    false
);

console.log("PASS: High tide restriction");

state.environment.tide = "low";

assert.deepEqual(
    visible(),
    ["seventh_trace"]
);

console.log("PASS: Low tide discovery");

for (const patch of [
    {
        inventory: []
    },

    {
        selectedItem: null
    },

    {
        currentScene: "beach_01"
    }
]) {
    assert.equal(
        revealSeventh({
            ...structuredClone(state),
            ...patch
        }),
        false
    );
}

console.log("PASS: Item required");
console.log("PASS: Selection required");
console.log("PASS: Location restriction");

assert.ok(
    revealSeventh(state)
);

console.log("PASS: Secret passage unlocked");

assert.equal(
    revealSeventh(state),
    false
);

assert.ok(
    state.inventory.includes("star_print")
);

console.log("PASS: Item retained");

for (const time of ["day", "night"]) {
    for (const tide of ["low", "high"]) {
        state.environment = {
            timeOfDay: time,
            tide
        };

        assert.deepEqual(
            visible(),

            [
                tide === "low"
                    ? "to_seventh"
                    : "seventh_high"
            ]
        );
    }
}

console.log("PASS: All four environment routes");

const room = scenes.garden_seventh;

assert.ok(
    room.hotspots.some(
        h =>
            h.target === "garden_02" &&
            !h.conditions
    )
);

console.log("PASS: Unrestricted return path");

assert.equal(
    items.glass_seed.name,
    "유리 씨앗"
);

console.log("PASS: Glass seed definition");

assert.ok(
    clues.seventh_letter.content
);

console.log("PASS: Childhood letter");

state.environment.tide = "low";

state.currentScene = room.id;

state.visitedScenes.push(room.id);

state.discoveredClues.push("seventh_letter");

state.inventory.push("glass_seed");

state.flags.collected_collect_glass_seed = true;

assert.equal(
    buildMap(state).groups.find(
        group => group.current
    ).id,
    "garden"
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

resetGameState();

assert.ok(
    !state.flags.seventhFound
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Scenes:", Object.keys(scenes).length);
console.log("Items:", Object.keys(items).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
