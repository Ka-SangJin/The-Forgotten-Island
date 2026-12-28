import assert from "node:assert/strict";

import "../js/data/sunken-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    acquireRelic,
    activateRelic
} from "../js/systems/environment.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    attemptSymbolPuzzle
} from "../js/systems/symbol-puzzle.js";

import {
    discoverClue,
    hasClue
} from "../js/systems/clues.js";

console.log("================================");
console.log("Sunken Temple Integration Test");
console.log("================================");

resetGameState();

function hotspot(sceneId, hotspotId) {
    const result = scenes[sceneId].hotspots.find(
        entry => entry.id === hotspotId
    );

    assert.ok(
        result,
        `Missing hotspot: ${hotspotId}`
    );

    return result;
}

function reachable(startId) {
    const visited = new Set();
    const queue = [startId];

    while (queue.length > 0) {
        const id = queue.shift();

        if (visited.has(id)) {
            continue;
        }

        visited.add(id);

        for (const entry of scenes[id].hotspots) {
            if (
                entry.type === "move" &&
                isHotspotVisible(entry) &&
                !visited.has(entry.target)
            ) {
                queue.push(entry.target);
            }
        }
    }

    return visited;
}

const entrance = hotspot(
    "garden_02",
    "to_sunken_temple"
);

const seal = hotspot(
    "sunken_01",
    "sunken_seal_device"
);

const innerDoor = hotspot(
    "sunken_01",
    "enter_sunken_temple"
);

assert.equal(
    isHotspotVisible(entrance),
    false
);

assert.equal(
    isHotspotVisible(innerDoor),
    false
);

console.log("PASS: Initial temple lock");

for (const relicId of [
    "relic_sun",
    "relic_moon",
    "relic_high_tide",
    "relic_low_tide"
]) {
    acquireRelic(relicId);
}

Object.assign(gameState.flags, {
    forestGateOpened: true,
    firstRelicsAcquired: true,
    lighthouseUnlocked: true,
    caveUnlocked: true,
    tideRelicsAcquired: true,
    gardenShortcutOpened: true
});

activateRelic("relic_low_tide");

assert.equal(
    isHotspotVisible(entrance),
    false
);

console.log("PASS: Garden memory required");

gameState.flags.gardenMemoryUnlocked = true;

assert.equal(
    isHotspotVisible(entrance),
    true
);

activateRelic("relic_high_tide");

assert.equal(
    isHotspotVisible(entrance),
    false
);

console.log("PASS: Low tide entrance");

for (const time of ["day", "night"]) {
    for (const tide of ["high", "low"]) {
        gameState.environment.timeOfDay = time;
        gameState.environment.tide = tide;

        assert.equal(
            isHotspotVisible(seal),
            time === "night" && tide === "low",
            `Invalid seal visibility: ${time}/${tide}`
        );
    }
}

console.log("PASS: Combined environment conditions");

activateRelic("relic_moon");
activateRelic("relic_low_tide");

const sealClue = hotspot(
    "sunken_01",
    "read_sunken_seal_record"
);

assert.equal(
    discoverClue(sealClue.clue),
    true
);

assert.equal(
    hasClue("sunken_seal_record"),
    true
);

console.log("PASS: Seal inscription");

let result = attemptSymbolPuzzle(
    "sunken_seal",
    ["sun", "sun", "sun", "sun"]
);

assert.equal(result.success, false);

assert.equal(
    isHotspotVisible(innerDoor),
    false
);

console.log("PASS: Incorrect seal sequence");

result = attemptSymbolPuzzle(
    "sunken_seal",
    ["wave", "moon", "star", "sun"]
);

assert.equal(result.success, true);

assert.equal(
    gameState.flags.sunkenSealOpened,
    true
);

assert.equal(
    isHotspotVisible(innerDoor),
    true
);

assert.equal(
    isHotspotVisible(seal),
    false
);

console.log("PASS: Temple seal opened");

assert.ok(
    reachable("garden_02").has("sunken_core")
);

console.log("PASS: Core chamber reachable");

const shortcut = hotspot(
    "sunken_02",
    "open_sunken_shortcut"
);

const caveExit = hotspot(
    "sunken_02",
    "to_cave_shortcut"
);

const caveEntrance = hotspot(
    "cave_02",
    "to_sunken_shortcut"
);

assert.equal(
    isHotspotVisible(shortcut),
    true
);

assert.equal(
    isHotspotVisible(caveExit),
    false
);

assert.equal(
    isHotspotVisible(caveEntrance),
    false
);

Object.assign(
    gameState.flags,
    shortcut.effects.flags
);

assert.equal(
    isHotspotVisible(shortcut),
    false
);

assert.equal(
    isHotspotVisible(caveExit),
    true
);

assert.equal(
    isHotspotVisible(caveEntrance),
    true
);

console.log("PASS: Two-way cave shortcut");

for (const time of ["day", "night"]) {
    for (const tide of ["high", "low"]) {
        gameState.environment.timeOfDay = time;
        gameState.environment.tide = tide;

        assert.equal(
            isHotspotVisible(innerDoor),
            true
        );

        assert.ok(
            reachable("sunken_core")
                .has("garden_02")
        );

        assert.ok(
            reachable("sunken_core")
                .has("cave_02")
        );

        assert.ok(
            reachable("cave_02")
                .has("sunken_core")
        );
    }
}

console.log("PASS: Permanent seal unlock");
console.log("PASS: All four environment routes");

gameState.flags.sunkenShortcutOpened = false;

assert.ok(
    reachable("sunken_core")
        .has("garden_02")
);

console.log("PASS: Escape without shortcut");

for (const clueId of [
    "sunken_departure_record",
    "sunken_core_record"
]) {
    assert.equal(
        discoverClue(clueId),
        true
    );

    assert.equal(
        hasClue(clueId),
        true
    );
}

console.log("PASS: Final story records");

resetGameState();

assert.equal(
    isHotspotVisible(entrance),
    false
);

assert.equal(
    isHotspotVisible(innerDoor),
    false
);

assert.equal(
    isHotspotVisible(caveEntrance),
    false
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Total scenes:", Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");