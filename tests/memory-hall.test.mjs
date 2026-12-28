
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";
import {clues} from "../js/data/clues.js";

import {
    registerMemoryHall,
    hallBackground,
    memories,
    traces
} from "../js/data/memory-hall.js";

import {
    checkMemoryLinks,
    solveMemoryHall
} from "../js/systems/memory-hall.js";

import {
    createInitialState,
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

import {
    buildMap
} from "../js/systems/island-map.js";

console.log("================================");
console.log("Hall of Memories Integration Test");
console.log("================================");

registerMemoryHall(scenes);

const stairs=scenes.memory_stairs;
const hall=scenes.memory_hall;

assert.ok(hall);

assert.equal(
    stairs.hotspots.filter(
        h=>h.target==="memory_hall"
    ).length,
    1
);

console.log("PASS: Hall registration");
console.log("PASS: Duplicate prevention");

assert.ok(
    hall.hotspots.some(
        h=>h.target==="memory_stairs" &&
        !h.conditions
    )
);

console.log("PASS: Return path");

assert.equal(memories.length,3);
assert.equal(traces.length,3);

console.log("PASS: Six pillar definitions");

assert.ok(clues.keeper_promise);

assert.equal(
    clues.keeper_promise.region,
    "temple"
);

console.log("PASS: Keeper story record");

const s=createInitialState();

assert.ok(
    hallBackground(s).endsWith("memory_hall.png")
);

console.log("PASS: Initial background");

let configurations=0;
let valid=0;

for(const a of traces){
    for(const b of traces){
        for(const c of traces){
            configurations++;

            if(checkMemoryLinks({
                child:a.id,
                sailor:b.id,
                keeper:c.id
            })){
                valid++;
            }
        }
    }
}

assert.equal(configurations,27);
assert.equal(valid,1);

console.log("PASS: Unique solution");

assert.equal(checkMemoryLinks(null),false);

assert.equal(checkMemoryLinks({}),false);

assert.equal(
    checkMemoryLinks({
        child:"heron",
        sailor:"heron",
        keeper:"lantern"
    }),
    false
);

console.log("PASS: Invalid input");
console.log("PASS: Duplicate item rejection");

const solution={
    child:"heron",
    sailor:"compass",
    keeper:"lantern"
};

s.currentScene="memory_hall";

assert.equal(
    solveMemoryHall(s,solution),
    false
);

console.log("PASS: Guardian mechanism required");

s.flags.guardianMemoryOpened=true;

s.currentScene="temple_01";

assert.equal(
    solveMemoryHall(s,solution),
    false
);

console.log("PASS: Wrong location");

s.currentScene="memory_hall";

const before=JSON.stringify(s);

assert.equal(
    solveMemoryHall(s,{
        child:"compass",
        sailor:"heron",
        keeper:"lantern"
    }),
    false
);

assert.equal(JSON.stringify(s),before);

console.log("PASS: Wrong answer preserves state");

assert.ok(solveMemoryHall(s,solution));

assert.ok(s.flags.memoryHallAwakened);

assert.ok(
    s.solvedPuzzles.includes("memory_links")
);

console.log("PASS: Hall awakened");

assert.ok(
    hallBackground(s).endsWith(
        "memory_hall_awakened.png"
    )
);

console.log("PASS: Activated background");

assert.equal(
    solveMemoryHall(s,solution),
    false
);

console.log("PASS: Repeated solution blocked");

gameState.flags.memoryHallAwakened=true;

assert.ok(
    hall.background.endsWith(
        "memory_hall_awakened.png"
    )
);

resetGameState();

assert.ok(
    hall.background.endsWith(
        "memory_hall.png"
    )
);

console.log("PASS: Live background change");
console.log("PASS: New game reset");

s.visitedScenes.push(
    "temple_01",
    "memory_stairs",
    "memory_hall"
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

assert.ok(restored.flags.memoryHallAwakened);

assert.equal(
    restored.currentScene,
    "memory_hall"
);

assert.ok(
    restored.solvedPuzzles.includes("memory_links")
);

console.log("PASS: Save restoration");

console.log("--------------------------------");
console.log("Configurations tested:",configurations);
console.log("Valid solutions:",valid);
console.log("Scenes:",Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
