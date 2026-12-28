import assert from "node:assert/strict";

import "../js/data/altar-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    inspections
} from "../js/data/inspections.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    getAltars,
    getAltar,
    getCurrentAltar,
    isAltarUnlocked,
    canUseAltar,
    useAltarRelic
} from "../js/systems/altar.js";

import {
    acquireRelic
} from "../js/systems/environment.js";

import {
    moveToScene
} from "../js/systems/scene.js";

import {
    openInspection,
    closeInspection
} from "../js/systems/inspection.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

console.log("================================");
console.log("Altar Integration Test");
console.log("================================");

resetGameState();

closeInspection();

assert.equal(
    getAltars().length,
    3
);

assert.equal(
    getAltar("invalid_altar"),
    null
);

assert.equal(
    getCurrentAltar(),
    null
);

console.log("PASS: Altar definitions");

assert.equal(
    isAltarUnlocked("guardian_altar"),
    true
);

assert.equal(
    isAltarUnlocked("cave_altar"),
    false
);

assert.equal(
    isAltarUnlocked("garden_altar"),
    false
);

console.log("PASS: Initial altar locks");

assert.equal(
    canUseAltar("guardian_altar"),
    false
);

assert.equal(
    useAltarRelic(
        "guardian_altar",
        "relic_moon"
    ).success,
    false
);

console.log("PASS: Wrong location");

moveToScene("temple_01");

assert.equal(
    canUseAltar("guardian_altar"),
    false
);

openInspection("guardian_detail");

assert.equal(
    canUseAltar("guardian_altar"),
    true
);

assert.equal(
    getCurrentAltar().id,
    "guardian_altar"
);

console.log("PASS: Guardian inspection");

assert.equal(
    useAltarRelic(
        "guardian_altar",
        "relic_moon"
    ).success,
    false
);

console.log("PASS: Unacquired relic");

acquireRelic("relic_moon");
acquireRelic("relic_sun");

let result = useAltarRelic(
    "guardian_altar",
    "relic_moon"
);

assert.equal(result.success, true);
assert.equal(result.changed, true);

assert.equal(
    gameState.environment.timeOfDay,
    "night"
);

console.log("PASS: Guardian activation");

result = useAltarRelic(
    "guardian_altar",
    "relic_moon"
);

assert.equal(result.success, true);
assert.equal(result.changed, false);

console.log("PASS: Same environment");

closeInspection();

moveToScene("cave_03");

assert.equal(
    canUseAltar("cave_altar"),
    false
);

const caveDevice =
    scenes.cave_03.hotspots.find(
        hotspot =>
            hotspot.id ===
            "cave_altar_device"
    );

assert.equal(
    isHotspotVisible(caveDevice),
    false
);

console.log("PASS: Cave altar locked");

acquireRelic("relic_high_tide");
acquireRelic("relic_low_tide");

gameState.flags.tideRelicsAcquired =
    true;

assert.equal(
    canUseAltar("cave_altar"),
    true
);

assert.equal(
    isHotspotVisible(caveDevice),
    true
);

console.log("PASS: Cave altar unlocked");

result = useAltarRelic(
    "cave_altar",
    "relic_low_tide"
);

assert.equal(result.success, true);

assert.equal(
    gameState.environment.tide,
    "low"
);

assert.equal(
    gameState.environment.timeOfDay,
    "night"
);

console.log("PASS: Cave tide activation");

moveToScene("garden_02");

assert.equal(
    canUseAltar("garden_altar"),
    false
);

gameState.flags.gardenMemoryUnlocked =
    true;

assert.equal(
    canUseAltar("garden_altar"),
    true
);

console.log("PASS: Garden altar unlocked");

Object.assign(gameState.flags, {
    forestGateOpened: true,
    firstRelicsAcquired: true,
    gardenShortcutOpened: true,
    caveUnlocked: true
});

function reachable(startId) {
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

for (const timeRelic of [
    "relic_sun",
    "relic_moon"
]) {
    for (const tideRelic of [
        "relic_high_tide",
        "relic_low_tide"
    ]) {
        assert.equal(
            useAltarRelic(
                "garden_altar",
                timeRelic
            ).success,
            true
        );

        assert.equal(
            useAltarRelic(
                "garden_altar",
                tideRelic
            ).success,
            true
        );

        assert.ok(
            reachable("garden_02")
                .has("temple_01")
        );

        assert.ok(
            reachable("temple_01")
                .has("garden_02")
        );
    }
}

console.log("PASS: All four environment routes");

gameState.flags.gardenShortcutOpened =
    false;

useAltarRelic(
    "garden_altar",
    "relic_high_tide"
);

const shortcutAction =
    scenes.garden_01.hotspots.find(
        hotspot =>
            hotspot.id ===
            "open_garden_shortcut"
    );

assert.ok(
    reachable("garden_02")
        .has("garden_01")
);

assert.equal(
    isHotspotVisible(shortcutAction),
    true
);

Object.assign(
    gameState.flags,
    shortcutAction.effects.flags
);

assert.ok(
    reachable("garden_02")
        .has("temple_01")
);

console.log("PASS: Recoverable closed shortcut");

let altarHotspots = 0;

for (const location of [
    ...Object.values(scenes),
    ...Object.values(inspections)
]) {
    for (const hotspot of location.hotspots) {
        if (hotspot.type === "relic-device") {
            assert.ok(
                getAltar(hotspot.altar),
                `Invalid altar: ${hotspot.id}`
            );

            altarHotspots++;
        }
    }
}

assert.equal(altarHotspots, 3);

console.log("PASS: Altar hotspot references");

resetGameState();

closeInspection();

assert.equal(
    getCurrentAltar(),
    null
);

assert.equal(
    isAltarUnlocked("cave_altar"),
    false
);

assert.equal(
    isAltarUnlocked("garden_altar"),
    false
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Total altars:", getAltars().length);
console.log("Altar hotspots:", altarHotspots);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");