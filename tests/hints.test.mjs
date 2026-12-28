import assert from "node:assert/strict";

import {
    createInitialState
} from "../js/core/state.js";

import {
    getHint
} from "../js/systems/hints.js";

console.log("================================");
console.log("Hint System Integration Test");
console.log("================================");

const s = createInitialState();

function check(id) {
    const before = structuredClone(s);

    const hint = getHint(s);

    assert.equal(hint.id, id);

    assert.equal(hint.steps.length, 3);

    assert.ok(
        hint.steps.every(text => text.trim())
    );

    assert.deepEqual(s, before);

    console.log("PASS:", id);

    return hint.steps[1];
}

check("tool");

s.inventory.push("crowbar");

check("wreck");

s.flags.wreckOpened = true;

check("disc");

s.inventory.push("stone_disc");

check("gate");

s.flags.forestGateOpened = true;

check("relic");

s.flags.firstRelicsAcquired = true;

const day = check("village");

s.environment.timeOfDay = "night";

assert.notEqual(
    check("village"),
    day
);

console.log("PASS: Day/night adaptation");

s.solvedPuzzles.push(
    "village_lighthouse_gate"
);

check("light");

s.flags.caveUnlocked = true;

check("cave");

s.flags.tideRelicsUnlocked = true;

check("tide");

s.flags.tideRelicsAcquired = true;

const high = check("coast");

s.environment.tide = "low";

assert.notEqual(
    check("coast"),
    high
);

console.log("PASS: Tide adaptation");

s.currentScene = "garden_02";

check("garden");

s.flags.gardenMemoryUnlocked = true;

check("entrance");

s.currentScene = "sunken_02";

check("seal");

s.flags.sunkenSealOpened = true;

check("balance");

s.solvedPuzzles.push("island_balance");

const normal = check("ending");

s.discoveredClues.push(
    "garden_memory",
    "sunken_departure_record",
    "sunken_core_record"
);

assert.notEqual(
    check("ending"),
    normal
);

console.log("PASS: True ending adaptation");

console.log("PASS: State integrity");

console.log("--------------------------------");
console.log("Hint situations: 15");
console.log("Hint levels: 3");
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
