import assert from "node:assert/strict";
import { getExpansionHint } from "../js/systems/expansion-hints.js";
import { getHint } from "../js/systems/hints.js";

function state(scene, flags = {}, inventory = [], clues = []) {
    return {
        currentScene: scene,
        flags,
        inventory,
        discoveredClues: clues,
        solvedPuzzles: [],
        acquiredRelics: [],
        environment: {
            timeOfDay: "day",
            tide: "high"
        }
    };
}

let passed = 0;

function check(id, s) {
    const before = structuredClone(s);
    const result = getExpansionHint(s);

    assert.ok(result);
    assert.equal(result.id, id);
    assert.equal(result.steps.length, 3);
    assert.ok(result.steps.every(text => text.trim()));
    assert.deepEqual(s, before);
    assert.deepEqual(getHint(s), result);

    passed++;
    console.log("PASS:", id);
}

check("exp-bloom", state("cave_02", {
    tideRelicsAcquired: true
}));

check("exp-pearl", state("cave_flower", {
    lakeBloomed: true
}));

check("exp-boat-pearl", state("boat_07"));

check("exp-boat", state(
    "boat_07", {}, ["crystal_pearl"]
));

check("exp-guardian", state(
    "temple_01", {}, ["crystal_pearl"], ["boat_memory"]
));

check("exp-stairs", state("memory_stairs"));

check("exp-memory-links", state("memory_hall"));

check("exp-keeper-promise", state("memory_hall", {
    memoryHallAwakened: true
}));

check("exp-hall-next", state(
    "memory_hall",
    { memoryHallAwakened: true },
    [],
    ["keeper_promise"]
));

check("exp-hall-bell", state(
    "memory_hall",
    { memoryHallAwakened: true },
    [],
    ["keeper_promise", "erased_name"]
));

const records = ["keeper_diary", "keeper_letter"];

check("exp-keeper-records", state("keeper_desk"));

check("exp-keeper-lantern", state(
    "keeper_desk", {}, [], records
));

check("exp-keeper-key", state(
    "keeper_room", {}, ["keeper_lantern"], records
));

check("exp-keeper-cabinet", state(
    "keeper_room",
    {},
    ["keeper_lantern", "keeper_key"],
    records
));

check("exp-craft-lantern", state(
    "keeper_room",
    { keeperCabinetOpened: true },
    ["keeper_lantern", "crystal_pearl"],
    records
));

check("exp-name-light", state("name_wall"));

check("exp-name-wall", state(
    "name_wall", {}, ["memory_lantern"]
));

check("exp-bell-drain", state("bell_room"));

check("exp-bell-clapper", state("bell_room", {
    bellDrained: true
}));

check("exp-bell-ring", state(
    "bell_room",
    { bellDrained: true },
    ["bell_clapper"]
));

assert.equal(
    getExpansionHint(state("beach_01")),
    null
);

assert.equal(
    getExpansionHint(state(
        "bell_room", {}, [], ["bell_memory"]
    )),
    null
);

assert.equal(
    getExpansionHint(state(
        "boat_07", {}, [], ["boat_memory"]
    )),
    null
);

assert.equal(
    getExpansionHint(state(
        "name_wall", {}, [], ["erased_name"]
    )),
    null
);

console.log(`EXPANSION HINT TESTS: ${passed}/20 PASS`);
console.log("PASS: Fallback and completed puzzle checks");