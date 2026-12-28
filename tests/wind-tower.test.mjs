import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { clues } from "../js/data/clues.js";

import {
    validDirections,
    getDirections,
    isAligned,
    canOperate,
    turnDirection,
    resetDirections,
    ringBells,
    getWindTowerHint
} from "../js/systems/wind-tower.js";

import {
    registerWindTower
} from "../js/data/wind-tower-content.js";

function state() {
    return {
        currentScene: "wind_tower",
        environment: {
            timeOfDay: "day",
            tide: "high"
        },
        flags: {
            observatoryActivated: true
        },
        inventory: [],
        selectedItem: null,
        solvedPuzzles: [],
        discoveredClues: []
    };
}

let combinations = 0;
let solutions = 0;

for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
        for (let c = 0; c < 4; c++) {
            for (let d = 0; d < 4; d++) {
                combinations++;

                const s = state();
                s.flags.windDirections = [a,b,c,d];

                if (ringBells(s).success) {
                    solutions++;

                    assert.equal(s.flags.windTowerSolved, true);
                    assert.deepEqual(
                        s.solvedPuzzles,
                        ["wind_tower_alignment"]
                    );
                } else {
                    assert.equal(
                        s.flags.windTowerSolved,
                        undefined
                    );
                }
            }
        }
    }
}

assert.equal(combinations, 256);
assert.equal(solutions, 1);
assert.equal(isAligned([1,2,3,0]), true);

assert.equal(validDirections([0,1,2,4]), false);
assert.equal(validDirections([0,1,2]), false);
assert.equal(validDirections([0,1,2,0.5]), false);
assert.equal(validDirections(new Array(4)), false);

const s = state();

assert.equal(canOperate(s), true);
assert.equal(ringBells(s).success, false);

assert.equal(turnDirection(s, -1), false);
assert.equal(turnDirection(s, 4), false);

for (let i = 0; i < 4; i++) {
    assert.equal(turnDirection(s, 0), true);
}

assert.deepEqual(getDirections(s), [0,0,0,0]);

turnDirection(s, 0);
turnDirection(s, 1);
turnDirection(s, 1);
turnDirection(s, 2);
turnDirection(s, 2);
turnDirection(s, 2);

assert.deepEqual(getDirections(s), [1,2,3,0]);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(
    getDirections(restored),
    [1,2,3,0]
);

const result = ringBells(restored);

assert.equal(result.success, true);
assert.deepEqual(result.sequence, [0,1,2,3]);

assert.equal(ringBells(restored).success, false);
assert.equal(turnDirection(restored, 0), false);
assert.equal(resetDirections(restored), false);

const locked = state();
locked.flags.observatoryActivated = false;
locked.flags.windDirections = [1,2,3,0];

assert.equal(canOperate(locked), false);
assert.equal(ringBells(locked).success, false);

const elsewhere = state();
elsewhere.currentScene = "valley_observatory";

assert.equal(canOperate(elsewhere), false);

const reset = state();
turnDirection(reset, 0);
assert.equal(resetDirections(reset), true);
assert.deepEqual(getDirections(reset), [0,0,0,0]);

assert.ok(scenes.wind_tower);
assert.ok(items.lost_bronze_gear);
assert.ok(clues.wind_keeper_record);

assert.ok(fs.existsSync(items.lost_bronze_gear.image));
assert.ok(fs.existsSync(scenes.wind_tower.background));

const path = scenes.valley_observatory.hotspots.find(
    h => h.id === "observatory_wind_path"
);

assert.equal(path.type, "move");
assert.equal(path.target, "wind_tower");
assert.equal(
    path.conditions.flags.observatoryActivated,
    true
);

assert.ok(scenes.wind_tower.hotspots.some(
    h => h.target === "valley_observatory"
));

const reward = scenes.wind_tower.hotspots.find(
    h => h.id === "collect_lost_bronze_gear"
);

assert.equal(reward.item, "lost_bronze_gear");
assert.equal(reward.conditions.flags.windTowerSolved, true);

const count = scenes.wind_tower.hotspots.length;

registerWindTower(scenes);

assert.equal(scenes.wind_tower.hotspots.length, count);

const h = state();
const before = JSON.stringify(h);

assert.equal(
    getWindTowerHint(h).id,
    "exp-wind-record"
);

assert.equal(JSON.stringify(h), before);

h.discoveredClues.push("wind_keeper_record");

assert.equal(
    getWindTowerHint(h).id,
    "exp-wind-directions"
);

h.flags.windDirections = [1,2,3,0];

ringBells(h);

assert.equal(
    getWindTowerHint(h).id,
    "exp-wind-reward"
);

h.inventory.push("lost_bronze_gear");

assert.equal(
    getWindTowerHint(h).id,
    "exp-wind-complete"
);

console.log("[PASS] All 256 combinations checked");
console.log("[PASS] Exactly one solution");
console.log("[PASS] Observatory prerequisite");
console.log("[PASS] Direction rotation");
console.log("[PASS] Bell sequence");
console.log("[PASS] Reward conditions");
console.log("[PASS] State serialization");
console.log("[PASS] Scene registration");
console.log("[PASS] Hint integration");
console.log("[PASS] Wind tower tests");