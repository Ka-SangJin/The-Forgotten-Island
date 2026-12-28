import {
    balancePuzzles
} from "../js/data/balance-puzzles.js";

import assert from "node:assert/strict";

import { existsSync } from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    inspections
} from "../js/data/inspections.js";

import { items } from "../js/data/items.js";
import { puzzles } from "../js/data/puzzles.js";
import { clues } from "../js/data/clues.js";
import { relics } from "../js/data/relics.js";
import { altars } from "../js/data/altars.js";

import {
    symbolPuzzles
} from "../js/data/symbol-puzzles.js";

import {
    lightPuzzles
} from "../js/data/light-puzzles.js";

console.log("================================");
console.log("Scene Connection Test");
console.log("================================");

let hotspotCount = 0;

const checkedAssets = new Set();

function validateAsset(path) {
    if (!path || checkedAssets.has(path)) {
        return;
    }

    const url = new URL(
        `../${path.replace(/^\.\//, "")}`,
        import.meta.url
    );

    assert.ok(
        existsSync(url),
        `Missing asset: ${path}`
    );

    checkedAssets.add(path);
}

function validateHotspots(location) {
    const ids = new Set();

    for (const hotspot of location.hotspots) {
        hotspotCount++;

        assert.ok(
            !ids.has(hotspot.id),
            `Duplicate hotspot: ${location.id}/${hotspot.id}`
        );

        ids.add(hotspot.id);

        assert.ok(
            hotspot.x >= 0 &&
            hotspot.y >= 0 &&
            hotspot.width > 0 &&
            hotspot.height > 0 &&
            hotspot.x + hotspot.width <= 100 &&
            hotspot.y + hotspot.height <= 100,
            `Invalid position: ${location.id}/${hotspot.id}`
        );

        switch (hotspot.type) {
            case "move":
                assert.ok(
                    scenes[hotspot.target],
                    `Invalid scene: ${hotspot.target}`
                );
                break;

            case "zoom":
                assert.ok(
                    inspections[hotspot.target]
                );
                break;

            case "collect":
                assert.ok(
                    items[hotspot.item]
                );
                break;

            case "puzzle":
                assert.ok(
                    puzzles[hotspot.puzzle]
                );
                break;

            case "symbol-puzzle":
                assert.ok(
                    symbolPuzzles[hotspot.puzzle]
                );
                break;

            case "balance-puzzle":
                assert.ok(
                    balancePuzzles[hotspot.puzzle],
                    `Invalid balance puzzle: ${hotspot.puzzle}`
                );
                break;

            case "light-puzzle":
                assert.ok(
                    lightPuzzles[hotspot.puzzle]
                );
                break;

            case "clue":
                assert.ok(
                    clues[hotspot.clue]
                );
                break;

            case "collect-relics":
                for (const id of hotspot.relics) {
                    assert.ok(relics[id]);
                }
                break;

            case "flag-action":
                assert.ok(
                    hotspot.effects?.flags
                );

                assert.ok(
                    Object.values(
                        hotspot.effects.flags
                    ).every(
                        value =>
                            typeof value === "boolean"
                    )
                );
                break;

            case "relic-device":
                assert.ok(
                    altars[hotspot.altar],
                    `Invalid altar: ${hotspot.altar}`
                );
                break;

            case "inspect":
                break;

            default:
                assert.fail(
                    `Unknown type: ${hotspot.type}`
                );
        }
    }
}

function validateLocation(id, location) {
    assert.equal(location.id, id);

    validateHotspots(location);

    for (
        const [key, value] of
        Object.entries(location)
    ) {
        if (
            key.startsWith("background") &&
            typeof value === "string"
        ) {
            validateAsset(value);
        }
    }

    console.log(`PASS: ${location.name}`);
}

for (
    const [id, scene] of
    Object.entries(scenes)
) {
    validateLocation(id, scene);
}

for (
    const [id, inspection] of
    Object.entries(inspections)
) {
    validateLocation(id, inspection);
}

for (const item of Object.values(items)) {
    validateAsset(item.image);
}

for (const relic of Object.values(relics)) {
    validateAsset(relic.image);
}

console.log("PASS: Asset references");

for (const altar of Object.values(altars)) {
    assert.ok(
        scenes[altar.scene],
        `Invalid altar scene: ${altar.id}`
    );

    if (altar.inspection) {
        assert.ok(
            inspections[altar.inspection]
        );

        assert.ok(
            scenes[altar.scene].hotspots.some(
                hotspot =>
                    hotspot.type === "zoom" &&
                    hotspot.target === altar.inspection
            )
        );
    }

    const location = altar.inspection
        ? inspections[altar.inspection]
        : scenes[altar.scene];

    assert.ok(
        location.hotspots.some(
            hotspot =>
                hotspot.type === "relic-device" &&
                hotspot.altar === altar.id
        )
    );
}

console.log("PASS: Altar references");

function findReachable(startId) {
    const visited = new Set();

    const queue = [startId];

    while (queue.length > 0) {
        const sceneId = queue.shift();

        if (visited.has(sceneId)) {
            continue;
        }

        visited.add(sceneId);

        for (
            const hotspot of
            scenes[sceneId].hotspots
        ) {
            if (
                hotspot.type === "move" &&
                !visited.has(hotspot.target)
            ) {
                queue.push(hotspot.target);
            }
        }
    }

    return visited;
}

const reachable =
    findReachable("beach_01");

for (const sceneId of Object.keys(scenes)) {
    assert.ok(
        reachable.has(sceneId),
        `Unreachable: ${sceneId}`
    );

    assert.ok(
        findReachable(sceneId).has("beach_01"),
        `Cannot return: ${sceneId}`
    );
}

console.log("PASS: Structural reachability");

console.log("--------------------------------");
console.log("Scenes:", Object.keys(scenes).length);
console.log("Inspections:", Object.keys(inspections).length);
console.log("Hotspots:", hotspotCount);
console.log("Altars:", Object.keys(altars).length);
console.log("Assets verified:", checkedAssets.size);
console.log("Reachable scenes:", reachable.size);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");