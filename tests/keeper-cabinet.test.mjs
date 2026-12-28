
import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import {scenes} from "../js/data/scenes.js";
import {items} from "../js/data/items.js";
import {recipes} from "../js/data/recipes.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    findRecipe,
    craft
} from "../js/systems/crafting.js";

import {
    unlockKeeperCabinet,
    handleKeeperCabinet
} from "../js/systems/keeper-cabinet.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Memory Lantern Integration Test");
console.log("================================");

assert.ok(items.memory_lantern);
assert.ok(items.name_tablet);

assert.equal(
    items.memory_lantern.name,
    "기억의 등불"
);

assert.equal(
    items.name_tablet.name,
    "이름을 잃은 석판"
);

assert.ok(
    fs.existsSync(items.memory_lantern.image)
);

assert.ok(
    fs.existsSync(items.name_tablet.image)
);

console.log("PASS: Item definitions");
console.log("PASS: Image references");

assert.equal(
    items.crystal_pearl.combinable,
    true
);

assert.equal(
    items.keeper_lantern.combinable,
    true
);

console.log("PASS: Combinable materials");

assert.equal(
    recipes.filter(
        r=>r.id==="awaken_lantern"
    ).length,
    1
);

assert.ok(
    findRecipe(
        "star_plate",
        "photo_paper"
    )
);

console.log("PASS: Existing recipe preserved");

for(const [a,b] of [
    ["keeper_lantern","crystal_pearl"],
    ["crystal_pearl","keeper_lantern"]
]){
    const s=createInitialState();

    const recipe=findRecipe(a,b);

    assert.ok(recipe);

    assert.equal(
        recipe.result,
        "memory_lantern"
    );

    assert.equal(craft(s,a,b),null);

    s.inventory.push(a);

    const before=JSON.stringify(s);

    assert.equal(craft(s,a,b),null);

    assert.equal(JSON.stringify(s),before);

    s.inventory.push(b,"keeper_key");

    assert.equal(
        craft(s,a,b),
        "memory_lantern"
    );

    assert.ok(
        s.inventory.includes("memory_lantern")
    );

    assert.ok(
        s.inventory.includes("crystal_pearl")
    );

    assert.ok(
        s.inventory.includes("keeper_key")
    );

    assert.ok(
        !s.inventory.includes("keeper_lantern")
    );

    assert.equal(
        s.selectedItem,
        "memory_lantern"
    );

    assert.ok(
        s.flags.crafted_awaken_lantern
    );

    assert.equal(craft(s,a,b),null);

    console.log("PASS: Crafting order",a,b);
}

console.log("PASS: Missing materials");
console.log("PASS: Material consumption");
console.log("PASS: Pearl retained");
console.log("PASS: Duplicate crafting blocked");

const s=createInitialState();

s.currentScene="keeper_room";

assert.ok(
    scenes.keeper_room.hotspots.some(
        h=>h.id==="keeper_cabinet"
    )
);

console.log("PASS: Cabinet hotspot");

assert.equal(
    unlockKeeperCabinet(s),
    false
);

s.inventory.push("keeper_key");

s.selectedItem="keeper_key";

assert.equal(
    unlockKeeperCabinet(s),
    false
);

console.log("PASS: Hall completion required");

s.flags.memoryHallAwakened=true;

s.currentScene="keeper_desk";

assert.equal(
    unlockKeeperCabinet(s),
    false
);

console.log("PASS: Wrong location");

s.currentScene="keeper_room";

s.selectedItem=null;

assert.equal(
    unlockKeeperCabinet(s),
    false
);

console.log("PASS: Key selection required");

s.inventory=[];

s.selectedItem="keeper_key";

assert.equal(
    unlockKeeperCabinet(s),
    false
);

console.log("PASS: Key ownership required");

s.inventory.push("keeper_key");

let renders=0;
let message="";

const mock={
    render(){
        renders++;
    },

    showMessage(text){
        message=text;
    }
};

handleKeeperCabinet(mock,s);

assert.equal(renders,1);

assert.ok(
    message.includes("석판")
);

assert.ok(s.flags.keeperCabinetOpened);

assert.ok(
    s.solvedPuzzles.includes("keeper_cabinet")
);

assert.ok(
    s.inventory.includes("name_tablet")
);

assert.ok(
    s.inventory.includes("keeper_key")
);

assert.equal(
    s.selectedItem,
    "name_tablet"
);

console.log("PASS: Cabinet unlocked");
console.log("PASS: Name tablet acquired");
console.log("PASS: Key retained");
console.log("PASS: Inventory refresh");

s.selectedItem="keeper_key";

assert.equal(
    unlockKeeperCabinet(s),
    false
);

assert.equal(
    s.inventory.filter(
        id=>id==="name_tablet"
    ).length,
    1
);

console.log("PASS: Duplicate reward prevention");

s.inventory.push(
    "keeper_lantern",
    "crystal_pearl"
);

craft(
    s,
    "keeper_lantern",
    "crystal_pearl"
);

s.visitedScenes.push(
    "temple_01",
    "memory_stairs",
    "memory_hall",
    "keeper_room"
);

s.unlockedRegions.push("temple");

const db=new Map();

const store=createStore({
    getItem:k=>db.get(k)??null,
    setItem:(k,v)=>db.set(k,v)
});

store.save(s);

const restored=store.load();

assert.ok(
    restored.inventory.includes("memory_lantern")
);

assert.ok(
    restored.inventory.includes("name_tablet")
);

assert.ok(
    restored.flags.keeperCabinetOpened
);

assert.ok(
    restored.flags.crafted_awaken_lantern
);

console.log("PASS: Save restoration");

const fresh=createInitialState();

assert.ok(!fresh.flags.keeperCabinetOpened);

assert.ok(
    !fresh.flags.crafted_awaken_lantern
);

console.log("PASS: New game reset");

console.log("--------------------------------");
console.log("Items:",Object.keys(items).length);
console.log("Recipes:",recipes.length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
