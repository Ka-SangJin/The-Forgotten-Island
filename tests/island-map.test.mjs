import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    buildMap
} from "../js/systems/island-map.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Island Map Integration Test");
console.log("================================");

const state = createInitialState();

let map = buildMap(state);

assert.equal(map.count, 1);

console.log("PASS: Initial discovery");

assert.equal(
    map.groups.filter(
        group => group.title === "미탐험"
    ).length,
    8
);

console.log("PASS: Hidden regions");

assert.equal(
    map.groups.find(
        group => group.current
    ).id,
    "beach"
);

console.log("PASS: Initial location");

const data = new Map();

const store = createStore({
    getItem: key => data.get(key) ?? null,

    setItem: (key, value) =>
        data.set(key, value)
});

for (const id of Object.keys(scenes)) {
    state.currentScene = id;

    state.visitedScenes.push(id, id);

    map = buildMap(state);

    assert.equal(
        map.groups.filter(
            group => group.current
        ).length,
        1
    );

    assert.equal(
        map.groups.find(
            group => group.current
        ).id,
        scenes[id].region
    );
}

console.log("PASS: All scene locations");
console.log("PASS: Current region detection");

assert.equal(
    map.count,
    Object.keys(scenes).length
);

console.log("PASS: Duplicate prevention");

store.save(state);

assert.deepEqual(
    buildMap(store.load()),
    map
);

console.log("PASS: Save restoration");

assert.equal(
    buildMap(createInitialState()).count,
    1
);

console.log("PASS: New game reset");

console.log("--------------------------------");
console.log("Regions:", map.groups.length);
console.log("Scenes:", map.count);
console.log("Discovery: 100%");
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
