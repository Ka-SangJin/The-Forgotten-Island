import assert from "node:assert/strict";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    getSymbolPuzzle,
    isSymbolPuzzleSolved,
    attemptSymbolPuzzle
} from "../js/systems/symbol-puzzle.js";

import {
    symbolPuzzles,
    symbols
} from "../js/data/symbol-puzzles.js";

console.log("================================");
console.log("Symbol Puzzle Engine Test");
console.log("================================");

const puzzleId = "village_lighthouse_gate";

resetGameState();

const puzzle = getSymbolPuzzle(puzzleId);

assert.ok(puzzle);

assert.equal(
    isSymbolPuzzleSolved(puzzleId),
    false
);

console.log("PASS: Initial state");

for (
    const definition of
    Object.values(symbolPuzzles)
) {
    assert.ok(definition.answer.length > 0);

    for (
        const symbolId of
        definition.availableSymbols
    ) {
        assert.ok(symbols[symbolId]);
    }

    for (const symbolId of definition.answer) {
        assert.ok(
            definition.availableSymbols.includes(
                symbolId
            )
        );
    }
}

console.log("PASS: Puzzle definitions");

let result = attemptSymbolPuzzle(
    "invalid_puzzle",
    []
);

assert.equal(result.success, false);

console.log("PASS: Invalid puzzle");

result = attemptSymbolPuzzle(
    puzzleId,
    null
);

assert.equal(result.success, false);

console.log("PASS: Invalid input");

result = attemptSymbolPuzzle(
    puzzleId,
    ["moon", "sun"]
);

assert.equal(result.success, false);

console.log("PASS: Incomplete sequence");

result = attemptSymbolPuzzle(
    puzzleId,
    ["moon", "sun", "invalid", "moon"]
);

assert.equal(result.success, false);

console.log("PASS: Invalid symbol");

result = attemptSymbolPuzzle(
    puzzleId,
    ["sun", "sun", "sun", "sun"]
);

assert.equal(result.success, false);

assert.equal(
    isSymbolPuzzleSolved(puzzleId),
    false
);

assert.equal(
    gameState.flags.lighthouseUnlocked ?? false,
    false
);

console.log("PASS: Incorrect sequence");

result = attemptSymbolPuzzle(
    puzzleId,
    ["moon", "sun", "wave", "moon"]
);

assert.equal(result.success, true);

assert.equal(
    isSymbolPuzzleSolved(puzzleId),
    true
);

assert.equal(
    gameState.flags.lighthouseUnlocked,
    true
);

console.log("PASS: Correct sequence");

result = attemptSymbolPuzzle(
    puzzleId,
    ["sun", "sun", "sun", "sun"]
);

assert.equal(result.alreadySolved, true);

assert.equal(
    gameState.solvedPuzzles.filter(
        id => id === puzzleId
    ).length,
    1
);

console.log("PASS: Duplicate prevention");

resetGameState();

assert.equal(
    isSymbolPuzzleSolved(puzzleId),
    false
);

assert.equal(
    gameState.flags.lighthouseUnlocked ?? false,
    false
);

console.log("PASS: State reset");

console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");