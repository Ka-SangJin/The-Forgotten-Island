
import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";
import {items} from "../js/data/items.js";
import {clues} from "../js/data/clues.js";

import {
    registerKeeperRoom
} from "../js/data/keeper-room.js";

import {
    gameState,
    resetGameState
} from "../js/core/state.js";

import {
    addItem,
    hasItem
} from "../js/systems/inventory.js";

import {
    discoverClue,
    hasClue
} from "../js/systems/clues.js";

import {
    buildMap
} from "../js/systems/island-map.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Keeper Room Integration Test");
console.log("================================");

resetGameState();

registerKeeperRoom(scenes);

const hall=scenes.memory_hall;
const room=scenes.keeper_room;
const desk=scenes.keeper_desk;

assert.ok(room);
assert.ok(desk);

assert.equal(
    hall.hotspots.filter(
        h=>h.target==="keeper_room"
    ).length,
    1
);

console.log("PASS: Room registration");
console.log("PASS: Duplicate prevention");

const locked=hall.hotspots.find(
    h=>h.id==="keeper_room_pending"
);

const entrance=hall.hotspots.find(
    h=>h.id==="enter_keeper_room"
);

assert.equal(
    locked.conditions.flags.memoryHallAwakened,
    false
);

assert.equal(
    entrance.conditions.flags.memoryHallAwakened,
    true
);

console.log("PASS: Hall completion required");

for(const [a,b] of [
    ["keeper_room","memory_hall"],
    ["keeper_room","keeper_desk"],
    ["keeper_desk","keeper_room"]
]){
    assert.ok(
        scenes[a].hotspots.some(
            h=>h.type==="move" &&
            h.target===b &&
            !h.conditions
        )
    );
}

console.log("PASS: Two-way navigation");

for(const scene of [room,desk]){
    assert.ok(fs.existsSync(scene.background));

    const spots=scene.hotspots;

    for(let i=0;i<spots.length;i++){
        const a=spots[i];

        assert.ok(
            a.x>=0 &&
            a.y>=0 &&
            a.width>0 &&
            a.height>0 &&
            a.x+a.width<=100 &&
            a.y+a.height<=100
        );

        for(let j=i+1;j<spots.length;j++){
            const b=spots[j];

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
}

console.log("PASS: Background files");
console.log("PASS: Hotspot bounds");
console.log("PASS: No hotspot overlap");

for(const id of [
    "keeper_lantern",
    "keeper_key"
]){
    assert.ok(items[id]);

    assert.ok(
        fs.existsSync(items[id].image)
    );

    const hotspot=desk.hotspots.find(
        h=>h.type==="collect" &&
        h.item===id
    );

    assert.ok(hotspot);

    assert.equal(
        hotspot.conditions.flags[
            "collected_"+hotspot.id
        ],
        false
    );

    assert.ok(addItem(id));

    assert.ok(hasItem(id));

    assert.equal(addItem(id),false);
}

console.log("PASS: Item definitions");
console.log("PASS: Item acquisition");
console.log("PASS: Duplicate prevention");

assert.equal(
    items.keeper_lantern.combinable,
    true
);

console.log("PASS: Lantern crafting preparation");

for(const id of [
    "keeper_diary",
    "keeper_letter"
]){
    assert.ok(clues[id]);

    assert.ok(
        desk.hotspots.some(
            h=>h.type==="clue" &&
            h.clue===id
        )
    );

    discoverClue(id);

    assert.ok(hasClue(id));
}

console.log("PASS: Keeper diary");
console.log("PASS: Sealed letter");

gameState.flags.guardianMemoryOpened=true;
gameState.flags.memoryHallAwakened=true;

gameState.currentScene="keeper_desk";

gameState.visitedScenes.push(
    "temple_01",
    "memory_stairs",
    "memory_hall",
    "keeper_room",
    "keeper_desk"
);

gameState.unlockedRegions.push("temple");

const map=buildMap(gameState);

const temple=map.groups.find(
    g=>g.id==="temple"
);

assert.ok(temple.current);

assert.ok(
    temple.places.some(
        p=>p.name==="수호자의 책상"
    )
);

console.log("PASS: Map integration");

const db=new Map();

const store=createStore({
    getItem:k=>db.get(k)??null,
    setItem:(k,v)=>db.set(k,v)
});

store.save(gameState);

const restored=store.load();

assert.equal(
    restored.currentScene,
    "keeper_desk"
);

assert.ok(
    restored.inventory.includes("keeper_lantern")
);

assert.ok(
    restored.inventory.includes("keeper_key")
);

assert.ok(
    restored.discoveredClues.includes("keeper_letter")
);

console.log("PASS: Save restoration");

resetGameState();

assert.equal(hasItem("keeper_key"),false);
assert.equal(hasItem("keeper_lantern"),false);
assert.equal(hasClue("keeper_diary"),false);

console.log("PASS: New game reset");

console.log("--------------------------------");
console.log("Scenes:",Object.keys(scenes).length);
console.log("Items:",Object.keys(items).length);
console.log("Clues:",Object.keys(clues).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
