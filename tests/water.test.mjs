import assert from "node:assert/strict";

import {
    pour
} from "../js/systems/water.js";

import {
    items
} from "../js/data/items.js";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

console.log("================================");
console.log("Water Puzzle Integration Test");
console.log("================================");

assert.ok(items.brass_heron);

console.log("PASS: Brass heron definition");

assert.ok(
    scenes.forest_01.hotspots.some(
        h => h.target === "forest_water"
    )
);

console.log("PASS: Forest entrance");

assert.ok(
    scenes.forest_water.hotspots.some(
        h => h.target === "forest_01"
    )
);

console.log("PASS: Return path");

const queue = [
    [[0, 0], 0]
];

const seen = new Set();

let minimum = Infinity;

for (const [v, n] of queue) {
    if (seen.has(String(v))) {
        continue;
    }

    seen.add(String(v));

    if (v[0] === 4) {
        minimum = Math.min(minimum, n);
    }

    for (let i = 0; i < 6; i++) {
        const [a, b] = pour(v, i);

        assert.ok(
            a >= 0 &&
            a <= 5 &&
            b >= 0 &&
            b <= 3
        );

        if (i >= 4) {
            assert.equal(
                a + b,
                v[0] + v[1]
            );
        }

        queue.push([
            [a, b],
            n + 1
        ]);
    }
}

assert.equal(minimum, 6);

assert.equal(seen.size, 16);

console.log("PASS: Capacity restrictions");
console.log("PASS: Water conservation");
console.log("PASS: Puzzle solvability");
console.log("PASS: Shortest solution");

console.log("--------------------------------");
console.log("Water states:", seen.size);
console.log("Shortest solution:", minimum);
console.log("Total scenes:", Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
