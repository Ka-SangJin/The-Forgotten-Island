import assert from "node:assert/strict";

import {
    resetGameState
} from "../js/core/state.js";

import {
    getClue,
    hasClue,
    discoverClue,
    getDiscoveredClues,
    getClueCount,
    getCluesByRegion
} from "../js/systems/clues.js";

console.log("================================");
console.log("Clue System Test");
console.log("================================");

resetGameState();

assert.equal(getClueCount(), 0);
console.log("PASS: Initial state");

assert.ok(getClue("village_diary"));
console.log("PASS: Clue data");

assert.equal(
    discoverClue("village_diary"),
    true
);
assert.equal(hasClue("village_diary"), true);
console.log("PASS: Clue discovery");

assert.equal(
    discoverClue("village_diary"),
    false
);
assert.equal(getClueCount(), 1);
console.log("PASS: Duplicate prevention");

assert.equal(
    discoverClue("invalid_clue"),
    false
);
console.log("PASS: Invalid clue");

discoverClue("archive_last_record");
discoverClue("archive_guardian_record");
discoverClue("village_square_symbol");

assert.equal(getClueCount(), 4);
assert.equal(getDiscoveredClues().length, 4);
console.log("PASS: Multiple clues");

assert.equal(
    getCluesByRegion("village").length,
    4
);

assert.equal(
    getCluesByRegion("beach").length,
    0
);
console.log("PASS: Region filtering");

resetGameState();

assert.equal(getClueCount(), 0);
assert.equal(hasClue("village_diary"), false);
console.log("PASS: State reset");

console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");