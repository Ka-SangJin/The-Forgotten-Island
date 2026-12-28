import assert from "node:assert/strict";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    getLightPuzzle,
    isLightPuzzleSolved,
    canUseLightPuzzle,
    createMirrorState,
    rotateMirror,
    reflectDirection,
    traceLight,
    attemptLightPuzzle
} from "../js/systems/light-puzzle.js";

import {
    acquireRelic,
    activateRelic
} from "../js/systems/environment.js";

console.log("================================");
console.log("Light Puzzle Engine Test");
console.log("================================");

const puzzleId = "lighthouse_light";

resetGameState();

const puzzle = getLightPuzzle(puzzleId);

assert.ok(puzzle);

assert.equal(
    isLightPuzzleSolved(puzzleId),
    false
);

console.log("PASS: Initial state");

assert.equal(
    reflectDirection("right", "slash"),
    "up"
);

assert.equal(
    reflectDirection("right", "backslash"),
    "down"
);

assert.equal(
    reflectDirection("up", "slash"),
    "right"
);

assert.equal(
    reflectDirection("up", "backslash"),
    "left"
);

assert.equal(
    reflectDirection("down", "slash"),
    "left"
);

assert.equal(
    reflectDirection("down", "backslash"),
    "right"
);

assert.equal(
    reflectDirection("left", "slash"),
    "down"
);

assert.equal(
    reflectDirection("left", "backslash"),
    "up"
);

console.log("PASS: Reflection rules");

const initial =
    createMirrorState(puzzleId);

assert.equal(
    initial.mirror_1,
    "backslash"
);

const rotated = rotateMirror(
    initial,
    "mirror_1"
);

assert.equal(
    rotated.mirror_1,
    "slash"
);

assert.equal(
    initial.mirror_1,
    "backslash"
);

console.log("PASS: Mirror rotation");

assert.equal(
    traceLight(puzzleId, initial)
        .reachedTarget,
    false
);

console.log("PASS: Initial path");

assert.equal(
    traceLight("invalid", {})
        .reachedTarget,
    false
);

assert.equal(
    traceLight(puzzleId, {})
        .reachedTarget,
    false
);

console.log("PASS: Invalid input");

const solution = {
    mirror_1: "slash",
    mirror_2: "slash",
    mirror_3: "backslash"
};

const trace = traceLight(
    puzzleId,
    solution
);

assert.equal(
    trace.reachedTarget,
    true
);

assert.equal(
    trace.reason,
    "target"
);

assert.deepEqual(
    trace.path.at(-1),
    puzzle.target
);

console.log("PASS: Correct light path");

assert.equal(
    canUseLightPuzzle(puzzleId),
    false
);

assert.equal(
    attemptLightPuzzle(
        puzzleId,
        solution
    ).success,
    false
);

console.log("PASS: Daytime restriction");

acquireRelic("relic_moon");

activateRelic("relic_moon");

assert.equal(
    canUseLightPuzzle(puzzleId),
    true
);

console.log("PASS: Night activation");

assert.equal(
    attemptLightPuzzle(
        puzzleId,
        initial
    ).success,
    false
);

assert.equal(
    gameState.flags.caveUnlocked ?? false,
    false
);

console.log("PASS: Incorrect configuration");

let solutionCount = 0;

const combinationCount =
    2 ** puzzle.mirrors.length;

for (
    let mask = 0;
    mask < combinationCount;
    mask++
) {
    const state = {};

    for (
        const [index, mirror] of
        puzzle.mirrors.entries()
    ) {
        state[mirror.id] =
            mask & (1 << index)
                ? "slash"
                : "backslash";
    }

    const result = traceLight(
        puzzleId,
        state
    );

    if (result.reachedTarget) {
        solutionCount++;
    }
}

assert.equal(solutionCount, 1);

console.log(
    "PASS: Unique solution"
);

const result = attemptLightPuzzle(
    puzzleId,
    solution
);

assert.equal(result.success, true);

assert.equal(
    isLightPuzzleSolved(puzzleId),
    true
);

assert.equal(
    gameState.flags.lighthouseActivated,
    true
);

assert.equal(
    gameState.flags.caveUnlocked,
    true
);

console.log("PASS: Puzzle effects");

const duplicate = attemptLightPuzzle(
    puzzleId,
    solution
);

assert.equal(
    duplicate.alreadySolved,
    true
);

assert.equal(
    gameState.solvedPuzzles.filter(
        id => id === puzzleId
    ).length,
    1
);

console.log("PASS: Duplicate prevention");

resetGameState();

assert.equal(
    isLightPuzzleSolved(puzzleId),
    false
);

assert.equal(
    gameState.flags.caveUnlocked ?? false,
    false
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log(
    "Configurations tested:",
    combinationCount
);
console.log(
    "Valid solutions:",
    solutionCount
);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");