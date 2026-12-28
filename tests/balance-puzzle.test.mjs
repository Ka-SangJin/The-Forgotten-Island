import assert from "node:assert/strict";

import "../js/data/sunken-content.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    acquireRelic
} from "../js/systems/environment.js";

import {
    moveToScene
} from "../js/systems/scene.js";

import {
    getBalancePuzzle,
    isBalancePuzzleSolved,
    canUseBalancePuzzle,
    createBalanceConfiguration,
    isValidBalanceConfiguration,
    rotateBalanceRing,
    getBalanceStatus,
    attemptBalancePuzzle
} from "../js/systems/balance-puzzle.js";

console.log("================================");
console.log("Balance Puzzle Engine Test");
console.log("================================");

resetGameState();

const puzzleId = "island_balance";

const puzzle = getBalancePuzzle(puzzleId);

assert.ok(puzzle);

assert.equal(puzzle.rings.length, 4);
assert.equal(puzzle.positions, 4);

assert.equal(
    getBalancePuzzle("invalid"),
    null
);

assert.equal(
    isBalancePuzzleSolved(puzzleId),
    false
);

console.log("PASS: Initial state");

const initial =
    createBalanceConfiguration(puzzleId);

assert.deepEqual(
    initial,
    [0, 2, 1, 3]
);

assert.notEqual(
    initial,
    puzzle.initial
);

console.log("PASS: Initial configuration");

assert.equal(
    canUseBalancePuzzle(puzzleId),
    false
);

assert.equal(
    attemptBalancePuzzle(
        puzzleId,
        puzzle.answer
    ).success,
    false
);

console.log("PASS: Initial device lock");

const rotated = rotateBalanceRing(
    puzzleId,
    initial,
    0
);

assert.deepEqual(
    rotated,
    [1, 3, 1, 3]
);

assert.deepEqual(
    initial,
    [0, 2, 1, 3]
);

console.log("PASS: Coupled ring rotation");

assert.deepEqual(
    rotateBalanceRing(
        puzzleId,
        [3, 3, 3, 3],
        0
    ),
    [0, 0, 3, 3]
);

console.log("PASS: Circular rotation");

assert.deepEqual(
    rotateBalanceRing(
        puzzleId,
        [0, 0, 0, 0],
        3
    ),
    [0, 0, 0, 1]
);

console.log("PASS: Independent final ring");

for (const configuration of [
    null,
    [],
    [0, 1],
    [0, 1, 2, 4],
    [0, -1, 2, 3],
    [0, 1, 2, 1.5],
    ["0", 1, 2, 3],
    new Array(4)
]) {
    assert.equal(
        isValidBalanceConfiguration(
            puzzleId,
            configuration
        ),
        false
    );
}

for (const index of [-1, 4, 1.5, null]) {
    assert.equal(
        rotateBalanceRing(
            puzzleId,
            initial,
            index
        ),
        null
    );
}

console.log("PASS: Invalid input");

const initialStatus = getBalanceStatus(
    puzzleId,
    initial
);

assert.equal(
    initialStatus.solved,
    false
);

assert.equal(
    getBalanceStatus(
        puzzleId,
        puzzle.answer
    ).solved,
    true
);

console.log("PASS: Balance status");

function exploreConfigurations(start) {
    const visited = new Set();

    const queue = [[...start]];

    while (queue.length > 0) {
        const current = queue.shift();

        const key = current.join(",");

        if (visited.has(key)) {
            continue;
        }

        visited.add(key);

        for (
            let i = 0;
            i < puzzle.controls.length;
            i++
        ) {
            const next = rotateBalanceRing(
                puzzleId,
                current,
                i
            );

            if (
                !visited.has(
                    next.join(",")
                )
            ) {
                queue.push(next);
            }
        }
    }

    return visited;
}

const configurations =
    exploreConfigurations(initial);

assert.equal(
    configurations.size,
    256
);

assert.ok(
    configurations.has(
        puzzle.answer.join(",")
    )
);

console.log("PASS: All 256 configurations reachable");

let testedStates = 0;
let solutionCount = 0;

for (const key of configurations) {
    const configuration =
        key.split(",").map(Number);

    const reachable =
        exploreConfigurations(configuration);

    assert.ok(
        reachable.has(
            puzzle.answer.join(",")
        ),

        `Unsolvable state: ${key}`
    );

    const status = getBalanceStatus(
        puzzleId,
        configuration
    );

    if (status.solved) {
        solutionCount++;
    }

    testedStates++;
}

assert.equal(testedStates, 256);
assert.equal(solutionCount, 1);

console.log("PASS: No unsolvable configuration");
console.log("PASS: Unique solution");

Object.assign(gameState.flags, {
    lighthouseUnlocked: true,
    caveUnlocked: true,
    tideRelicsAcquired: true,
    gardenMemoryUnlocked: true,
    sunkenSealOpened: true
});

assert.equal(
    canUseBalancePuzzle(puzzleId),
    false
);

console.log("PASS: Wrong location restriction");

moveToScene("sunken_core");

assert.equal(
    canUseBalancePuzzle(puzzleId),
    false
);

console.log("PASS: Missing relic restriction");

for (const relicId of [
    "relic_sun",
    "relic_moon",
    "relic_high_tide",
    "relic_low_tide"
]) {
    acquireRelic(relicId);
}

assert.equal(
    canUseBalancePuzzle(puzzleId),
    true
);

gameState.flags.gardenMemoryUnlocked = false;

assert.equal(
    canUseBalancePuzzle(puzzleId),
    false
);

gameState.flags.gardenMemoryUnlocked = true;

console.log("PASS: Progress requirements");

let result = attemptBalancePuzzle(
    puzzleId,
    initial
);

assert.equal(result.success, false);

assert.equal(
    gameState.flags.islandBalanceRestored ?? false,
    false
);

console.log("PASS: Incorrect configuration");

result = attemptBalancePuzzle(
    puzzleId,
    puzzle.answer
);

assert.equal(result.success, true);

assert.equal(
    gameState.flags.islandBalanceRestored,
    true
);

assert.equal(
    gameState.flags.finalChoiceUnlocked,
    true
);

assert.equal(
    isBalancePuzzleSolved(puzzleId),
    true
);

console.log("PASS: Island balance restored");
console.log("PASS: Final choice unlocked");

result = attemptBalancePuzzle(
    puzzleId,
    puzzle.answer
);

assert.equal(
    result.alreadySolved,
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
    isBalancePuzzleSolved(puzzleId),
    false
);

assert.equal(
    canUseBalancePuzzle(puzzleId),
    false
);

assert.equal(
    gameState.flags.finalChoiceUnlocked ?? false,
    false
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Configurations tested:", testedStates);
console.log("Valid solutions:", solutionCount);
console.log("Unsolvable states: 0");
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");