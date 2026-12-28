
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    availableEndings,
    getEndingProgress,
    endingRequirements
} from "../js/data/island-endings.js";

import {clues} from "../js/data/clues.js";
import {scenes} from "../js/data/scenes.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("True Ending Integration Test");
console.log("================================");

const ids=endingRequirements.map(e=>e.id);

for(const id of ids){
    assert.ok(
        clues[id],
        "Missing clue: "+id
    );

    assert.ok(
        clues[id].content.length>0,
        "Empty clue: "+id
    );

    console.log("[OK]",id);
}

console.log("PASS: All clue references");

for(const id of [
    "boat_07",
    "garden_02",
    "memory_stairs",
    "memory_hall",
    "keeper_room",
    "keeper_desk",
    "name_wall",
    "bell_room",
    "sunken_core"
]){
    assert.ok(
        scenes[id],
        "Missing scene: "+id
    );
}

console.log("PASS: Story locations");

assert.ok(
    scenes.name_wall.hotspots.some(
        h=>h.target==="bell_room"
    )
);

console.log("PASS: Bell room connected");

const s=createInitialState();

assert.equal(
    availableEndings(s.discoveredClues).length,
    2
);

for(let i=0;i<ids.length;i++){
    s.discoveredClues.push(ids[i]);

    const progress=getEndingProgress(
        s.discoveredClues
    );

    assert.equal(progress.count,i+1);

    assert.equal(
        progress.ready,
        i===6
    );
}

console.log("PASS: Progressive discovery");

for(const missing of ids){
    const partial=ids.filter(id=>id!==missing);

    assert.equal(
        availableEndings(partial).length,
        2
    );

    assert.equal(
        getEndingProgress(partial).missing[0].id,
        missing
    );
}

console.log("PASS: Every memory required");

s.currentScene="sunken_core";

s.visitedScenes.push("sunken_core");

s.unlockedRegions.push("sunken-temple");

s.flags.islandBalanceRestored=true;
s.flags.finalChoiceUnlocked=true;

const db=new Map();

const store=createStore({
    getItem:k=>db.get(k)??null,
    setItem:(k,v)=>db.set(k,v)
});

store.save(s);

const restored=store.load();

assert.equal(
    availableEndings(
        restored.discoveredClues
    ).length,
    3
);

assert.ok(
    getEndingProgress(
        restored.discoveredClues
    ).ready
);

console.log("PASS: Save restoration");

const fresh=createInitialState();

assert.equal(
    getEndingProgress(
        fresh.discoveredClues
    ).count,
    0
);

console.log("PASS: New game reset");

console.log("--------------------------------");
console.log("Required memories:",ids.length);
console.log("Total clues:",Object.keys(clues).length);
console.log("Total scenes:",Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
