import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    clues
} from "../js/data/clues.js";

import {
    registerPier
} from "../js/data/pier-content.js";

import {
    unlockPier
} from "../js/systems/pier.js";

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
console.log("Forgotten Pier Integration Test");
console.log("================================");

const state = createInitialState();

assert.equal(
    buildMap(state).groups.length,
    9
);

console.log("PASS: Nine regions");

assert.equal(
    buildMap(state).groups.find(
        group => group.id === "pier"
    ).title,
    "미탐험"
);

console.log("PASS: Hidden pier region");

assert.ok(scenes.pier_01);

assert.equal(
    scenes.pier_01.name,
    "잊혀진 선착장"
);

console.log("PASS: Pier registration");

registerPier();

const doors = scenes.beach_03.hotspots.filter(
    hotspot => hotspot.target === "pier_01"
);

assert.equal(doors.length, 1);

console.log("PASS: Duplicate prevention");

assert.equal(
    doors[0].conditions.flags.pierOpened,
    true
);

assert.equal(
    scenes.beach_03.hotspots.find(
        hotspot => hotspot.id === "pier_lock"
    ).conditions.flags.pierOpened,
    false
);

console.log("PASS: Lock conditions");

assert.ok(
    scenes.pier_01.hotspots.some(
        hotspot =>
            hotspot.target === "beach_03" &&
            !hotspot.conditions
    )
);

console.log("PASS: Unrestricted return path");

state.selectedItem = "pier_key";

assert.equal(
    unlockPier(state),
    false
);

console.log("PASS: Wrong location");

state.currentScene = "beach_03";

assert.equal(
    unlockPier(state),
    false
);

console.log("PASS: Missing key");

state.inventory.push("pier_key");

state.selectedItem = null;

assert.equal(
    unlockPier(state),
    false
);

console.log("PASS: Key selection required");

state.selectedItem = "pier_key";

assert.ok(unlockPier(state));

console.log("PASS: Pier unlocked");

assert.equal(
    unlockPier(state),
    false
);

console.log("PASS: Repeated unlock prevention");

assert.equal(state.selectedItem, null);

assert.ok(
    state.inventory.includes("pier_key")
);

console.log("PASS: Key retained");

state.currentScene = "pier_01";

state.visitedScenes.push("pier_01");

state.unlockedRegions.push("pier");

state.discoveredClues.push(
    clues.pier_manifest.id
);

assert.equal(
    clues.pier_manifest.title,
    "마지막 출항 명부"
);

console.log("PASS: Departure manifest");

assert.equal(
    buildMap(state).groups.find(
        group => group.current
    ).title,
    "선착장"
);

console.log("PASS: Map discovery");

const db = new Map();

const store = createStore({
    getItem: key => db.get(key) ?? null,

    setItem: (key, value) =>
        db.set(key, value)
});

store.save(state);

assert.deepEqual(
    store.load(),
    state
);

console.log("PASS: Save restoration");

console.log("--------------------------------");
console.log("Regions:", buildMap(state).groups.length);
console.log("Scenes:", Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
