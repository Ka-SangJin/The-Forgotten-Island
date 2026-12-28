import assert from "node:assert/strict";

import "../js/data/garden-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    inspections
} from "../js/data/inspections.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    acquireRelic,
    activateRelic
} from "../js/systems/environment.js";

import {
    discoverClue,
    hasClue
} from "../js/systems/clues.js";

import {
    attemptSymbolPuzzle
} from "../js/systems/symbol-puzzle.js";

console.log("================================");
console.log("Garden Integration Test");
console.log("================================");

resetGameState();

function findHotspot(location, id) {
    const hotspot = location.hotspots.find(
        hotspot => hotspot.id === id
    );

    assert.ok(
        hotspot,
        `Missing hotspot: ${id}`
    );

    return hotspot;
}

function findReachable(startId) {
    const visited = new Set();

    const queue = [startId];

    while (queue.length > 0) {
        const id = queue.shift();

        if (visited.has(id)) {
            continue;
        }

        visited.add(id);

        for (
            const hotspot of
            scenes[id].hotspots
        ) {
            if (
                hotspot.type === "move" &&
                isHotspotVisible(hotspot) &&
                !visited.has(hotspot.target)
            ) {
                queue.push(hotspot.target);
            }
        }
    }

    return visited;
}

const coast = scenes.beach_03;

const coastEntrance = findHotspot(
    coast,
    "to_garden_coast"
);

assert.equal(
    isHotspotVisible(coastEntrance),
    false
);

console.log("PASS: Initial coastal lock");

for (const relicId of [
    "relic_sun",
    "relic_moon",
    "relic_high_tide",
    "relic_low_tide"
]) {
    acquireRelic(relicId);
}

Object.assign(gameState.flags, {
    tideRelicsAcquired: true,
    forestGateOpened: true,
    firstRelicsAcquired: true,
    lighthouseUnlocked: true,
    caveUnlocked: true
});

activateRelic("relic_low_tide");

assert.equal(
    isHotspotVisible(coastEntrance),
    true
);

console.log("PASS: Low tide coastal entrance");

const coastalClue = findHotspot(
    inspections.stairs_detail,
    "read_coastal_inscription"
);

assert.equal(
    isHotspotVisible(coastalClue),
    true
);

assert.equal(
    discoverClue(coastalClue.clue),
    true
);

console.log("PASS: Coastal inscription");

const garden = scenes.garden_01;

const unlockShortcut = findHotspot(
    garden,
    "open_garden_shortcut"
);

const villageExit = findHotspot(
    garden,
    "to_village_shortcut"
);

const villageEntrance = findHotspot(
    scenes.village_02,
    "to_garden_shortcut"
);

assert.equal(
    isHotspotVisible(unlockShortcut),
    true
);

assert.equal(
    isHotspotVisible(villageExit),
    false
);

assert.equal(
    isHotspotVisible(villageEntrance),
    false
);

console.log("PASS: Initial shortcut lock");

Object.assign(
    gameState.flags,
    unlockShortcut.effects.flags
);

assert.equal(
    isHotspotVisible(unlockShortcut),
    false
);

assert.equal(
    isHotspotVisible(villageExit),
    true
);

assert.equal(
    isHotspotVisible(villageEntrance),
    true
);

console.log("PASS: Two-way shortcut");

activateRelic("relic_high_tide");

assert.equal(
    isHotspotVisible(coastEntrance),
    false
);

assert.equal(
    isHotspotVisible(villageExit),
    true
);

assert.ok(
    findReachable("garden_01")
        .has("temple_01")
);

assert.ok(
    findReachable("garden_02")
        .has("temple_01")
);

console.log("PASS: High tide escape route");

const pillars = scenes.garden_02;

const moonClue = findHotspot(
    pillars,
    "read_garden_moon_symbols"
);

const device = findHotspot(
    pillars,
    "garden_memory_device"
);

const memory = findHotspot(
    pillars,
    "read_garden_memory"
);

assert.equal(
    isHotspotVisible(moonClue),
    false
);

assert.equal(
    isHotspotVisible(device),
    false
);

console.log("PASS: Daytime restrictions");

activateRelic("relic_moon");

assert.equal(
    isHotspotVisible(moonClue),
    true
);

assert.equal(
    isHotspotVisible(device),
    true
);

assert.equal(
    discoverClue(moonClue.clue),
    true
);

console.log("PASS: Moonlight symbols");

let result = attemptSymbolPuzzle(
    device.puzzle,
    [
        "sun",
        "sun",
        "sun",
        "sun",
        "sun",
        "sun"
    ]
);

assert.equal(result.success, false);

assert.equal(
    isHotspotVisible(memory),
    false
);

console.log("PASS: Incorrect memory sequence");

result = attemptSymbolPuzzle(
    device.puzzle,
    [
        "star",
        "moon",
        "wave",
        "sun",
        "moon",
        "star"
    ]
);

assert.equal(result.success, true);

assert.equal(
    gameState.flags.gardenMemoryUnlocked,
    true
);

assert.equal(
    isHotspotVisible(memory),
    true
);

assert.equal(
    isHotspotVisible(device),
    false
);

console.log("PASS: Memory device unlocked");

discoverClue(memory.clue);

assert.equal(
    hasClue("garden_memory"),
    true
);

console.log("PASS: Garden memory discovered");

for (const time of ["day", "night"]) {
    for (const tide of ["high", "low"]) {
        gameState.environment.timeOfDay = time;

        gameState.environment.tide = tide;

        assert.ok(
            findReachable("garden_02")
                .has("temple_01"),
            `No escape route: ${time}/${tide}`
        );

        assert.ok(
            findReachable("temple_01")
                .has("garden_02"),
            `No garden access: ${time}/${tide}`
        );
    }
}

console.log("PASS: All four environment routes");

resetGameState();

assert.equal(
    isHotspotVisible(coastEntrance),
    false
);

assert.equal(
    isHotspotVisible(memory),
    false
);

assert.equal(
    isHotspotVisible(villageEntrance),
    false
);

console.log("PASS: State reset");

console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");