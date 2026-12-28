import assert from "node:assert/strict";

import {
    resetGameState
} from "../js/core/state.js";

import {
    getEnvironment,
    acquireRelic,
    activateRelic,
    hasRelic,
    isDay,
    isNight,
    isHighTide,
    isLowTide
} from "../js/systems/environment.js";

console.log(
    "================================"
);

console.log(
    "Environment System Test"
);

console.log(
    "================================"
);

resetGameState();

assert.equal(isDay(), true);
assert.equal(isHighTide(), true);

console.log("PASS: Initial environment");

assert.equal(
    activateRelic("relic_moon").success,
    false
);

console.log("PASS: Locked relic");

assert.equal(
    acquireRelic("relic_moon"),
    true
);

assert.equal(
    hasRelic("relic_moon"),
    true
);

console.log("PASS: Relic acquisition");

assert.equal(
    acquireRelic("relic_moon"),
    false
);

console.log("PASS: Duplicate prevention");

assert.equal(
    activateRelic("relic_moon").success,
    true
);

assert.equal(isNight(), true);

console.log("PASS: Night transition");

assert.equal(isHighTide(), true);

console.log("PASS: Independent tide state");

acquireRelic("relic_low_tide");

activateRelic("relic_low_tide");

assert.equal(isLowTide(), true);
assert.equal(isNight(), true);

console.log("PASS: Low tide transition");

acquireRelic("relic_sun");

activateRelic("relic_sun");

assert.equal(isDay(), true);
assert.equal(isLowTide(), true);

console.log("PASS: Day transition");

acquireRelic("relic_high_tide");

activateRelic("relic_high_tide");

assert.equal(isHighTide(), true);

console.log("PASS: High tide transition");

assert.equal(
    activateRelic("relic_high_tide").changed,
    false
);

console.log("PASS: Same environment");

assert.equal(
    acquireRelic("unknown_relic"),
    false
);

assert.equal(
    activateRelic("unknown_relic").success,
    false
);

console.log("PASS: Invalid relic");

resetGameState();

assert.deepEqual(
    getEnvironment(),
    {
        timeOfDay: "day",
        tide: "high"
    }
);

assert.equal(
    hasRelic("relic_moon"),
    false
);

console.log("PASS: State reset");

console.log(
    "================================"
);

console.log("ALL TESTS PASSED");

console.log(
    "================================"
);