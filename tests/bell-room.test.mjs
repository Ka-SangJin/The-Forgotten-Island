
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";
import {items} from "../js/data/items.js";
import {clues} from "../js/data/clues.js";

import {
    registerBellRoom,
    bellBackground
} from "../js/data/bell-room.js";

import {
    initialGears,
    rotateGear,
    gearsAligned,
    drainBellRoom,
    collectClapper,
    installClapper,
    ringBell
} from "../js/systems/bell-room.js";

import {
    createInitialState,
    gameState,
    resetGameState
} from "../js/core/state.js";

import {createStore} from "../js/systems/save.js";
import {buildMap} from "../js/systems/island-map.js";

console.log("================================");
console.log("Submerged Bell Integration Test");
console.log("================================");

registerBellRoom(scenes);

const wall=scenes.name_wall;
const room=scenes.bell_room;

assert.ok(room);

assert.equal(
    wall.hotspots.filter(
        h=>h.target==="bell_room"
    ).length,
    1
);

console.log("PASS: Bell room registration");
console.log("PASS: Duplicate prevention");

const entrance=wall.hotspots.find(
    h=>h.target==="bell_room"
);

assert.equal(
    entrance.conditions.flags.bellPassageUnlocked,
    true
);

assert.ok(
    room.hotspots.some(
        h=>h.target==="name_wall" &&
        !h.conditions
    )
);

console.log("PASS: Passage lock");
console.log("PASS: Unrestricted return");

for(let i=0;i<room.hotspots.length;i++){
    const a=room.hotspots[i];

    assert.ok(
        a.x>=0 &&
        a.y>=0 &&
        a.x+a.width<=100 &&
        a.y+a.height<=100
    );

    for(let j=i+1;j<room.hotspots.length;j++){
        const b=room.hotspots[j];

        const overlap=
            a.x<b.x+b.width &&
            a.x+a.width>b.x &&
            a.y<b.y+b.height &&
            a.y+a.height>b.y;

        assert.equal(
            overlap,
            false,
            a.id+" overlaps "+b.id
        );
    }
}

console.log("PASS: Hotspot bounds and overlap");

assert.ok(items.bell_clapper);
assert.ok(clues.bell_memory);

console.log("PASS: Item and clue definitions");

assert.deepEqual(
    rotateGear([0,0,0],0),
    [1,1,0]
);

assert.deepEqual(
    rotateGear([0,0,0],1),
    [1,1,1]
);

assert.deepEqual(
    rotateGear([0,0,0],2),
    [0,1,1]
);

console.log("PASS: Linked gear rotations");

assert.equal(rotateGear([0,0,0],3),null);
assert.equal(rotateGear([0,0],1),null);
assert.equal(rotateGear([0,4,0],1),null);

assert.equal(gearsAligned([0,0]),false);
assert.equal(gearsAligned(null),false);

console.log("PASS: Invalid input");

const solutions=[];

const reachable=new Set();

for(let a=0;a<4;a++){
    for(let b=0;b<4;b++){
        for(let c=0;c<4;c++){
            let gears=[...initialGears];

            for(let i=0;i<a;i++){
                gears=rotateGear(gears,0);
            }

            for(let i=0;i<b;i++){
                gears=rotateGear(gears,1);
            }

            for(let i=0;i<c;i++){
                gears=rotateGear(gears,2);
            }

            reachable.add(gears.join(","));

            if(gearsAligned(gears)){
                solutions.push([a,b,c]);
            }
        }
    }
}

assert.equal(reachable.size,64);

assert.deepEqual(
    solutions,
    [[1,2,3]]
);

console.log("PASS: All 64 configurations");
console.log("PASS: Unique combination");
console.log("PASS: Minimum six rotations");

const s=createInitialState();

assert.ok(
    bellBackground(s).endsWith("submerged_bell.png")
);

s.currentScene="bell_room";

assert.equal(
    drainBellRoom(s,[0,0,0]),
    false
);

console.log("PASS: Passage required");

s.flags.bellPassageUnlocked=true;

assert.equal(collectClapper(s),false);

assert.equal(ringBell(s),false);

assert.equal(
    drainBellRoom(s,[1,0,0]),
    false
);

console.log("PASS: Submerged chest restriction");
console.log("PASS: Incorrect gear configuration");

s.currentScene="name_wall";

assert.equal(
    drainBellRoom(s,[0,0,0]),
    false
);

console.log("PASS: Wrong location");

s.currentScene="bell_room";

assert.ok(
    drainBellRoom(s,[0,0,0])
);

assert.ok(s.flags.bellDrained);

assert.ok(
    bellBackground(s).endsWith("drained_bell.png")
);

console.log("PASS: Water drained");
console.log("PASS: Background transition");

gameState.flags.bellDrained=true;

assert.ok(
    room.background.endsWith("drained_bell.png")
);

resetGameState();

assert.ok(
    room.background.endsWith("submerged_bell.png")
);

console.log("PASS: Live background update");

assert.equal(
    drainBellRoom(s,[0,0,0]),
    false
);

assert.ok(collectClapper(s));

assert.ok(
    s.inventory.includes("bell_clapper")
);

assert.equal(collectClapper(s),false);

console.log("PASS: Clapper acquisition");
console.log("PASS: Duplicate prevention");

s.selectedItem=null;

assert.equal(installClapper(s),false);

console.log("PASS: Item selection required");

s.selectedItem="bell_clapper";

assert.ok(installClapper(s));

assert.ok(s.flags.clapperInstalled);

assert.ok(
    !s.inventory.includes("bell_clapper")
);

assert.equal(s.selectedItem,null);

console.log("PASS: Clapper installed");
console.log("PASS: Installed item removed");

assert.ok(ringBell(s));

assert.ok(s.flags.bellRung);

assert.ok(
    s.discoveredClues.includes("bell_memory")
);

assert.ok(
    s.solvedPuzzles.includes("bell_gate")
);

assert.ok(
    s.solvedPuzzles.includes("restore_bell")
);

assert.equal(ringBell(s),false);

console.log("PASS: Bell restored");
console.log("PASS: Final memory discovered");
console.log("PASS: Repeated reward blocked");

for(const timeOfDay of ["day","night"]){
    for(const tide of ["high","low"]){
        s.environment={timeOfDay,tide};

        assert.ok(
            bellBackground(s).endsWith(
                "drained_bell.png"
            )
        );

        assert.ok(s.flags.bellRung);
    }
}

console.log("PASS: Independent water level");

s.visitedScenes.push(
    "temple_01",
    "memory_stairs",
    "memory_hall",
    "name_wall",
    "bell_room"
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

assert.ok(restored.flags.bellDrained);
assert.ok(restored.flags.clapperInstalled);
assert.ok(restored.flags.bellRung);

assert.ok(
    restored.discoveredClues.includes(
        "bell_memory"
    )
);

assert.equal(
    restored.currentScene,
    "bell_room"
);

console.log("PASS: Save restoration");

assert.ok(!createInitialState().flags.bellRung);

console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Configurations:",reachable.size);
console.log("Solutions:",solutions.length);
console.log("Scenes:",Object.keys(scenes).length);
console.log("Items:",Object.keys(items).length);
console.log("Clues:",Object.keys(clues).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
