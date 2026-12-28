import assert from "node:assert/strict";
import { getHint } from "../js/systems/hints.js";

const memories = [
    "garden_memory",
    "boat_memory",
    "keeper_promise",
    "erased_name",
    "bell_memory",
    "sunken_departure_record",
    "sunken_core_record"
];

function makeState(clues = []) {
    return {
        flags: {
            islandBalanceRestored: true
        },
        solvedPuzzles: ["island_balance"],
        inventory: [],
        discoveredClues: clues,
        environment: {
            timeOfDay: "day",
            tide: "high"
        },
        currentScene: "sunken_core"
    };
}

let passed = 0;

function test(name, fn) {
    fn();
    passed++;
    console.log("PASS:", name);
}

test("No memories collected", () => {
    const result = getHint(makeState());
    assert.equal(result.id, "ending");
    assert.equal(result.steps.length, 3);
    assert.match(result.steps[0], /0개/);
});

test("Legacy three memories are insufficient", () => {
    const result = getHint(makeState([
        "garden_memory",
        "sunken_departure_record",
        "sunken_core_record"
    ]));

    assert.match(result.steps[0], /3개/);
    assert.match(result.steps[1], /선착장/);
});

test("Six memories collected", () => {
    const result = getHint(
        makeState(memories.slice(0, 6))
    );

    assert.match(result.steps[0], /6개/);
    assert.match(result.steps[1], /중심부/);
});

test("All seven memories collected", () => {
    const result = getHint(makeState(memories));

    assert.match(result.steps[0], /모두/);
    assert.equal(result.steps.length, 3);
});

test("Duplicate memories do not increase progress", () => {
    const result = getHint(makeState([
        "garden_memory",
        "garden_memory",
        "garden_memory"
    ]));

    assert.match(result.steps[0], /1개/);
});

test("Unknown clues do not increase progress", () => {
    const result = getHint(makeState([
        "unknown_clue"
    ]));

    assert.match(result.steps[0], /0개/);
});

test("All 128 memory combinations", () => {
    for (let mask = 0; mask < 128; mask++) {
        const clues = memories.filter(
            (_, i) => mask & (1 << i)
        );

        const result = getHint(makeState(clues));

        assert.equal(result.id, "ending");
        assert.equal(result.steps.length, 3);

        if (clues.length === 7) {
            assert.match(result.steps[0], /모두/);
        } else {
            assert.match(
                result.steps[0],
                new RegExp(`${clues.length}개`)
            );
        }
    }
});

console.log(`ENDING HINT TESTS: ${passed}/7 PASS`);