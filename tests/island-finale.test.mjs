
import assert from "node:assert/strict";

import {
    endings,
    availableEndings,
    getEndingProgress,
    endingRequirements
} from "../js/data/island-endings.js";

console.log("================================");
console.log("Ending System Test");
console.log("================================");

assert.equal(endings.length,3);

assert.deepEqual(
    endings.map(e=>e.id),
    ["return","stay","release"]
);

assert.equal(
    new Set(endings.map(e=>e.id)).size,
    3
);

for(const ending of endings){
    assert.ok(ending.title.length>0);
    assert.ok(ending.choice.length>0);
    assert.ok(ending.text.length>60);
}

console.log("PASS: Three ending definitions");
console.log("PASS: Unique ending IDs");
console.log("PASS: Story data");

const ids=[
    "garden_memory",
    "boat_memory",
    "keeper_promise",
    "erased_name",
    "bell_memory",
    "sunken_departure_record",
    "sunken_core_record"
];

assert.equal(endingRequirements.length,7);

assert.deepEqual(
    endingRequirements.map(e=>e.id),
    ids
);

console.log("PASS: Seven required memories");

let configurations=0;
let trueEndings=0;

for(let mask=0;mask<128;mask++){
    const clues=ids.filter(
        (_,i)=>mask&(1<<i)
    );

    const actual=availableEndings([
        ...clues,
        ...clues,
        "unknown"
    ]);

    const expected=mask===127
        ? ["return","stay","release"]
        : ["return","stay"];

    assert.deepEqual(
        actual.map(e=>e.id),
        expected
    );

    const progress=getEndingProgress(clues);

    assert.equal(progress.count,clues.length);

    assert.equal(
        progress.missing.length,
        7-clues.length
    );

    assert.equal(
        progress.ready,
        mask===127
    );

    if(progress.ready){
        trueEndings++;
    }

    configurations++;
}

assert.equal(configurations,128);
assert.equal(trueEndings,1);

console.log("PASS: All 128 clue combinations");
console.log("PASS: Unique true ending condition");
console.log("PASS: Default endings preserved");

assert.equal(
    availableEndings([
        "garden_memory",
        "sunken_departure_record",
        "sunken_core_record"
    ]).length,
    2
);

console.log("PASS: Previous shortcut blocked");

assert.equal(
    availableEndings(ids).length,
    3
);

assert.equal(
    availableEndings([]).length,
    2
);

assert.equal(
    availableEndings(["unknown"]).length,
    2
);

assert.equal(
    availableEndings([
        "garden_memory",
        "garden_memory",
        "garden_memory"
    ]).length,
    2
);

assert.equal(
    getEndingProgress(null).count,
    0
);

console.log("PASS: Duplicate clue prevention");
console.log("PASS: Unknown clue handling");
console.log("PASS: Empty progress");

console.log("--------------------------------");
console.log("Endings:",endings.length);
console.log("Configurations:",configurations);
console.log("True ending combinations:",trueEndings);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
