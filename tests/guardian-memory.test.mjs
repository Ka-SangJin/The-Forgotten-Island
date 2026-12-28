
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";

import {
    registerGuardianMemory
} from "../js/data/guardian-memory.js";

import {
    checkSockets,
    canOpenMemory,
    solveGuardianMemory
} from "../js/systems/guardian-memory.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

import {
    buildMap
} from "../js/systems/island-map.js";

console.log("================================");
console.log("Guardian Memory Integration Test");
console.log("================================");

registerGuardianMemory(scenes);

const temple=scenes.temple_01;
const stairs=scenes.memory_stairs;

assert.ok(stairs);

assert.equal(
    temple.hotspots.filter(
        h=>h.target==="memory_stairs"
    ).length,
    1
);

console.log("PASS: Stair registration");
console.log("PASS: Duplicate prevention");

assert.ok(
    stairs.hotspots.some(
        h=>h.target==="temple_01" &&
        !h.conditions
    )
);

console.log("PASS: Unrestricted return");

for(const id of [
    "inspect_guardian",
    "to_village",
    "to_cave",
    "back_to_path"
]){
    assert.ok(
        temple.hotspots.some(h=>h.id===id)
    );
}

console.log("PASS: Existing routes preserved");

const floor=temple.hotspots.find(
    h=>h.id==="inspect_temple_floor"
);

const entrance=temple.hotspots.find(
    h=>h.id==="enter_memory_stairs"
);

assert.equal(
    floor.conditions.flags.guardianMemoryOpened,
    false
);

assert.equal(
    entrance.conditions.flags.guardianMemoryOpened,
    true
);

console.log("PASS: Entrance conditions");

const options=[
    null,
    "brass_heron",
    "crystal_pearl"
];

let solutions=0;

for(const a of options){
    for(const b of options){
        if(checkSockets(a,b)){
            solutions++;
        }
    }
}

assert.equal(solutions,1);

console.log("PASS: Unique arrangement");

const s=createInitialState();

s.currentScene="temple_01";

assert.equal(canOpenMemory(s),false);

s.inventory.push(
    "brass_heron",
    "crystal_pearl"
);

assert.equal(canOpenMemory(s),false);

console.log("PASS: Boat memory required");

s.discoveredClues.push("boat_memory");

assert.ok(canOpenMemory(s));

s.currentScene="beach_01";

assert.equal(
    solveGuardianMemory(
        s,"brass_heron","crystal_pearl"
    ),
    false
);

console.log("PASS: Wrong location");

s.currentScene="temple_01";

s.inventory.pop();

assert.equal(canOpenMemory(s),false);

console.log("PASS: Pearl required");

s.inventory=["crystal_pearl"];

assert.equal(canOpenMemory(s),false);

console.log("PASS: Heron required");

s.inventory.push("brass_heron");

assert.equal(
    solveGuardianMemory(
        s,"crystal_pearl","brass_heron"
    ),
    false
);

console.log("PASS: Wrong arrangement");

assert.ok(
    solveGuardianMemory(
        s,"brass_heron","crystal_pearl"
    )
);

assert.ok(s.flags.guardianMemoryOpened);

assert.ok(
    s.solvedPuzzles.includes("guardian_memory")
);

console.log("PASS: Memory mechanism opened");

assert.equal(s.inventory.length,2);

assert.ok(
    s.inventory.includes("brass_heron") &&
    s.inventory.includes("crystal_pearl")
);

console.log("PASS: Items retained");

assert.equal(
    solveGuardianMemory(
        s,"brass_heron","crystal_pearl"
    ),
    false
);

console.log("PASS: Repeated activation blocked");

s.currentScene="memory_stairs";

s.visitedScenes.push(
    "temple_01",
    "memory_stairs"
);

s.unlockedRegions.push("temple");

const map=buildMap(s);

assert.ok(
    map.groups.find(
        g=>g.id==="temple"
    ).current
);

console.log("PASS: Map integration");

const db=new Map();

const store=createStore({
    getItem:k=>db.get(k)??null,
    setItem:(k,v)=>db.set(k,v)
});

store.save(s);

const restored=store.load();

assert.ok(restored.flags.guardianMemoryOpened);

assert.equal(
    restored.currentScene,
    "memory_stairs"
);

console.log("PASS: Save restoration");

assert.ok(
    !createInitialState().flags.guardianMemoryOpened
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Arrangements tested: 9");
console.log("Valid solutions:",solutions);
console.log("Total scenes:",Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
