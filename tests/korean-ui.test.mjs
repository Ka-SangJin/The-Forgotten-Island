import assert from "node:assert/strict";

import fs from "node:fs";

import "../js/data/final-content.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    getHint
} from "../js/systems/hints.js";

import {
    buildMap
} from "../js/systems/island-map.js";

const state = createInitialState();

assert.ok(
    getHint(state).steps.every(
        text => /[가-힣]/.test(text)
    )
);

console.log("PASS: Korean hints");

assert.equal(
    buildMap(state).groups.find(
        group => group.current
    ).title,
    "해변"
);

console.log("PASS: Korean map location");

assert.ok(
    buildMap(state).groups.some(
        group => group.title === "미탐험"
    )
);

console.log("PASS: Korean hidden regions");

for (const path of [
    "main",
    "systems/hints",
    "systems/island-map",
    "ui/hint-ui",
    "ui/island-map-ui"
]) {
    const text = fs.readFileSync(
        "js/" + path + ".js",
        "utf8"
    );

    assert.doesNotMatch(
        text,
        /\?{3,}|�/,
        path
    );
}

console.log("PASS: Korean UI encoding");
console.log("ALL TESTS PASSED");
