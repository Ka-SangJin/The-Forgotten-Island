
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";
import {clues} from "../js/data/clues.js";

import {
    registerLanterns
} from "../js/data/lanterns.js";

import {
    INITIAL,
    TARGET,
    toggleLight,
    solveLanterns
} from "../js/systems/lanterns.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Seven Lights Integration Test");
console.log("================================");

registerLanterns(scenes);

const boat = scenes.boat_07;

assert.equal(
    boat.hotspots.filter(
        h=>h.id==="boat_lanterns"
    ).length,
    1
);

assert.ok(
    boat.hotspots.some(
        h=>h.id==="boat_dial"
    )
);

assert.ok(
    boat.hotspots.some(
        h=>h.target==="pier_01"
    )
);

console.log("PASS: Boat registration");
console.log("PASS: Compass preserved");
console.log("PASS: Return path preserved");

const lamp = boat.hotspots.find(
    h=>h.id==="boat_lanterns"
);

for (const h of boat.hotspots) {
    if (h===lamp) continue;

    const overlap =
        lamp.x<h.x+h.width &&
        lamp.x+lamp.width>h.x &&
        lamp.y<h.y+h.height &&
        lamp.y+lamp.height>h.y;

    assert.equal(overlap,false);
}

console.log("PASS: No hotspot overlap");

assert.ok(clues.boat_memory);

assert.ok(
    clues.boat_memory.content.includes("황동 새")
);

console.log("PASS: Story clue");

assert.equal(toggleLight(0,0),67);
assert.equal(toggleLight(0,6),97);

assert.equal(toggleLight(0,-1),null);
assert.equal(toggleLight(0,7),null);
assert.equal(toggleLight(128,0),null);

for(let i=0;i<7;i++){
    assert.equal(
        toggleLight(
            toggleLight(INITIAL,i),
            i
        ),
        INITIAL
    );
}

console.log("PASS: Circular neighbors");
console.log("PASS: Reversible operations");
console.log("PASS: Invalid input");

const solutions=[];

for(let n=0;n<128;n++){
    let state=INITIAL;

    for(let i=0;i<7;i++){
        if(n&(1<<i)){
            state=toggleLight(state,i);
        }
    }

    if(state===TARGET){
        solutions.push(n);
    }
}

assert.deepEqual(solutions,[113]);

console.log("PASS: Unique toggle combination");

const s=createInitialState();

s.currentScene="boat_07";

assert.equal(solveLanterns(s,TARGET),false);

console.log("PASS: Pearl required");

s.inventory.push("crystal_pearl");

assert.equal(solveLanterns(s,TARGET),false);

console.log("PASS: Selection required");

s.selectedItem="crystal_pearl";

s.currentScene="pier_01";

assert.equal(solveLanterns(s,TARGET),false);

console.log("PASS: Wrong location");

s.currentScene="boat_07";

assert.equal(solveLanterns(s,INITIAL),false);

console.log("PASS: Incorrect configuration");

assert.ok(solveLanterns(s,TARGET));

assert.ok(s.flags.lanternsSolved);

assert.ok(s.solvedPuzzles.includes("seven_lights"));

assert.ok(s.discoveredClues.includes("boat_memory"));

assert.ok(s.inventory.includes("crystal_pearl"));

console.log("PASS: Puzzle solved");
console.log("PASS: Memory discovered");
console.log("PASS: Pearl retained");

s.selectedItem="crystal_pearl";

assert.equal(solveLanterns(s,TARGET),false);

assert.equal(
    s.discoveredClues.filter(
        id=>id==="boat_memory"
    ).length,
    1
);

console.log("PASS: Duplicate prevention");

const db=new Map();

const store=createStore({
    getItem:k=>db.get(k)??null,
    setItem:(k,v)=>db.set(k,v)
});

store.save(s);

const restored=store.load();

assert.ok(restored.flags.lanternsSolved);

assert.ok(
    restored.discoveredClues.includes(
        "boat_memory"
    )
);

assert.ok(
    restored.solvedPuzzles.includes(
        "seven_lights"
    )
);

console.log("PASS: Save restoration");

assert.ok(
    !createInitialState().flags.lanternsSolved
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Configurations tested: 128");
console.log("Valid combinations: 1");
console.log("Minimum moves: 4");
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
