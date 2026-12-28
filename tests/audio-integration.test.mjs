import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    audioSnapshot,
    detectAudioEvents,
    selectAudioEvent,
    isStateReset,
    AudioIntegration
} from "../js/systems/audio-integration.js";

const s = createInitialState();

const before = audioSnapshot(s);

assert.deepEqual(
    detectAudioEvents(null,before),
    []
);

assert.deepEqual(
    detectAudioEvents(before,before),
    []
);

console.log("[PASS] Silent initial render");
console.log("[PASS] Repeated render prevention");

s.currentScene = "forest_03";

assert.deepEqual(
    detectAudioEvents(
        before,audioSnapshot(s)
    ),
    ["move"]
);

console.log("[PASS] Scene transition");

let previous = audioSnapshot(s);

s.environment.timeOfDay = "night";

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["environment"]
);

previous = audioSnapshot(s);

s.environment.tide = "low";

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["environment"]
);

console.log("[PASS] Environment transitions");

previous = audioSnapshot(s);

s.inventory.push("crowbar");

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["collect"]
);

previous = audioSnapshot(s);

s.inventory.push("crowbar");

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    []
);

console.log("[PASS] Item acquisition");
console.log("[PASS] Duplicate item prevention");

previous = audioSnapshot(s);

s.discoveredClues.push("keeper_promise");

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["clue"]
);

console.log("[PASS] Clue discovery");

previous = audioSnapshot(s);

s.solvedPuzzles.push("memory_links");

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["solve"]
);

console.log("[PASS] Puzzle completion");

previous = audioSnapshot(s);

s.flags.crafted_memory_lantern = true;
s.inventory.push("memory_lantern");

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["combine"]
);

console.log("[PASS] Item crafting");

previous = audioSnapshot(s);

s.flags.lastCompletedEnding = "release";

assert.deepEqual(
    detectAudioEvents(
        previous,audioSnapshot(s)
    ),
    ["ending"]
);

console.log("[PASS] Ending detection");

assert.equal(
    selectAudioEvent([
        "collect","clue","solve"
    ]),
    "solve"
);

assert.equal(
    selectAudioEvent([
        "move","ending","solve"
    ]),
    "ending"
);

assert.equal(
    selectAudioEvent([]),
    null
);

console.log("[PASS] Sound priority");

assert.ok(
    isStateReset(
        audioSnapshot(s),
        audioSnapshot(createInitialState())
    )
);

console.log("[PASS] New game reset detection");

const calls = [];

const mock = {
    setSettings(settings) {
        calls.push(["settings",settings]);
    },
    setScene(scene,environment) {
        calls.push([
            "scene",
            scene?.id ?? scene,
            environment
        ]);
    },
    play(event) {
        calls.push(["play",event]);
    },
    stop() {
        calls.push(["stop"]);
    },
    async unlock() {
        calls.push(["unlock"]);
        return true;
    }
};

const integration =
    new AudioIntegration(mock);

const state = createInitialState();

integration.sync(state);

assert.equal(
    calls.filter(c=>c[0]==="play").length,
    0
);

state.currentScene = "forest_03";

integration.sync(state);

assert.deepEqual(
    calls.filter(c=>c[0]==="play"),
    [["play","move"]]
);

state.inventory.push("crowbar");
state.solvedPuzzles.push("test_puzzle");

integration.sync(state);

assert.deepEqual(
    calls.filter(c=>c[0]==="play"),
    [
        ["play","move"],
        ["play","solve"]
    ]
);

integration.sync(state);

assert.equal(
    calls.filter(c=>c[0]==="play").length,
    2
);

console.log("[PASS] Integrated sound dispatch");

integration.reset();

assert.equal(
    integration.previous,
    null
);

assert.deepEqual(
    calls.at(-1),
    ["stop"]
);

assert.equal(
    await integration.unlock(),
    true
);

assert.equal(
    integration.install(),
    false
);

console.log("[PASS] Audio lifecycle");
console.log("[PASS] Node compatibility");

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

const main = fs.readFileSync(
    "js/main.js","utf8"
);

assert.ok(
    engine.includes(
        "syncGameAudio(gameState)"
    )
);

assert.ok(
    main.includes("installGameAudio();")
);

console.log("[PASS] Engine integration");
console.log("[PASS] Browser initialization");
console.log("ALL TESTS PASSED");