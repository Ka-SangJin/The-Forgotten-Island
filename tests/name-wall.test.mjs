
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";
import {clues} from "../js/data/clues.js";

import {
    hiddenMarks,
    registerNameWall
} from "../js/data/name-wall.js";

import {
    placeTablet,
    canIlluminate,
    detectMark,
    solveNameWall
} from "../js/systems/name-wall.js";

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
console.log("Wall of Names Integration Test");
console.log("================================");

registerNameWall(scenes);

const hall=scenes.memory_hall;
const wall=scenes.name_wall;

assert.ok(wall);

assert.equal(
    hall.hotspots.filter(
        h=>h.target==="name_wall"
    ).length,
    1
);

console.log("PASS: Wall registration");
console.log("PASS: Duplicate prevention");

const entrance=hall.hotspots.find(
    h=>h.target==="name_wall"
);

assert.equal(
    entrance.conditions.flags.memoryHallAwakened,
    true
);

assert.ok(
    wall.hotspots.some(
        h=>h.target==="memory_hall" &&
        !h.conditions
    )
);

console.log("PASS: Hall completion required");
console.log("PASS: Unrestricted return path");

for(const h of hall.hotspots){
    if(h===entrance)continue;

    const overlap=
        entrance.x<h.x+h.width &&
        entrance.x+entrance.width>h.x &&
        entrance.y<h.y+h.height &&
        entrance.y+entrance.height>h.y;

    assert.equal(
        overlap,
        false,
        "Overlapping hotspot: "+h.id
    );
}

console.log("PASS: Entrance overlap check");

assert.equal(hiddenMarks.length,3);

assert.equal(
    new Set(hiddenMarks.map(m=>m.id)).size,
    3
);

for(const m of hiddenMarks){
    assert.equal(
        detectMark(m.x,m.y).id,
        m.id
    );
}

console.log("PASS: Three hidden marks");

assert.equal(detectMark(-1,50),null);
assert.equal(detectMark(101,80),null);
assert.equal(detectMark(NaN,20),null);
assert.equal(detectMark(0,0),null);

console.log("PASS: Invalid coordinates");

let accessible=0;

for(const m of hiddenMarks){
    let reachable=false;

    for(let x=2;x<=100;x+=3){
        for(let y=2;y<=100;y+=4){
            if(detectMark(x,y)?.id===m.id){
                reachable=true;
            }
        }
    }

    if(reachable)accessible++;
}

assert.equal(accessible,3);

console.log("PASS: Keyboard accessibility");

const s=createInitialState();

s.currentScene="name_wall";

assert.equal(placeTablet(s),false);

s.inventory.push("name_tablet");
s.selectedItem="name_tablet";

assert.equal(placeTablet(s),false);

s.flags.memoryHallAwakened=true;

s.currentScene="temple_01";

assert.equal(placeTablet(s),false);

console.log("PASS: Wrong location restriction");

s.currentScene="name_wall";
s.selectedItem=null;

assert.equal(placeTablet(s),false);

console.log("PASS: Tablet selection required");

s.selectedItem="name_tablet";

assert.ok(placeTablet(s));

assert.ok(s.flags.nameTabletPlaced);

assert.equal(placeTablet(s),false);

console.log("PASS: Tablet installed");

assert.equal(canIlluminate(s),false);

s.inventory.push("memory_lantern");

assert.equal(canIlluminate(s),false);

s.selectedItem="memory_lantern";

assert.ok(canIlluminate(s));

console.log("PASS: Lantern selection required");

assert.equal(
    solveNameWall(s,["wave","star"]),
    false
);

assert.equal(
    solveNameWall(s,["wave","wave","wave"]),
    false
);

assert.equal(
    solveNameWall(s,["wave","star","invalid"]),
    false
);

console.log("PASS: Incomplete discovery rejected");

assert.ok(
    solveNameWall(
        s,
        ["wave","feather","star"]
    )
);

assert.ok(s.flags.nameWallSolved);
assert.ok(s.flags.bellPassageUnlocked);

assert.ok(
    s.solvedPuzzles.includes("hidden_names")
);

assert.ok(
    s.discoveredClues.includes("erased_name")
);

assert.ok(clues.erased_name);

console.log("PASS: Wall solved");
console.log("PASS: Story record unlocked");
console.log("PASS: Bell passage flag unlocked");

assert.equal(
    solveNameWall(
        s,
        ["wave","feather","star"]
    ),
    false
);

console.log("PASS: Duplicate prevention");

s.visitedScenes.push(
    "temple_01",
    "memory_stairs",
    "memory_hall",
    "name_wall"
);

s.unlockedRegions.push("temple");

assert.ok(
    buildMap(s).groups.find(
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

assert.ok(restored.flags.nameWallSolved);
assert.ok(restored.flags.nameTabletPlaced);
assert.ok(restored.flags.bellPassageUnlocked);

assert.ok(
    restored.discoveredClues.includes("erased_name")
);

console.log("PASS: Save restoration");

assert.ok(
    !createInitialState().flags.nameWallSolved
);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Hidden marks:",hiddenMarks.length);
console.log("Scenes:",Object.keys(scenes).length);
console.log("Clues:",Object.keys(clues).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
