import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { clues } from "../js/data/clues.js";
import { items } from "../js/data/items.js";

import {
    validSeals,
    getSeals,
    isAligned,
    installSeed,
    canOperate,
    turnSeal,
    resetSeals,
    openTree,
    getAncientTreeHint
} from "../js/systems/ancient-tree.js";

import {
    treeBackground,
    registerAncientTree
} from "../js/data/ancient-tree-content.js";

function state() {
    return {
        currentScene:"ancient_tree",
        environment:{
            timeOfDay:"day",
            tide:"high"
        },
        flags:{
            windTowerSolved:true
        },
        inventory:["golden_seed"],
        selectedItem:"golden_seed",
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

let combinations = 0;
let solutions = 0;

for (let a=0;a<4;a++) {
    for (let b=0;b<4;b++) {
        for (let c=0;c<4;c++) {
            combinations++;

            const s = state();

            installSeed(s);

            s.flags.ancientTreeSeals = [a,b,c];

            if (openTree(s)) solutions++;
        }
    }
}

assert.equal(combinations,64);
assert.equal(solutions,1);

assert.equal(isAligned([1,2,3]),true);
assert.equal(validSeals([0,1,4]),false);
assert.equal(validSeals([0,1]),false);
assert.equal(validSeals(new Array(3)),false);

const s = state();

assert.equal(canOperate(s),false);

s.selectedItem = null;
assert.equal(installSeed(s),false);

s.selectedItem = "golden_seed";

assert.equal(installSeed(s),true);
assert.equal(installSeed(s),false);

assert.equal(s.inventory.includes("golden_seed"),false);
assert.equal(s.selectedItem,null);
assert.equal(canOperate(s),true);

assert.equal(openTree(s),false);
assert.equal(turnSeal(s,-1),false);
assert.equal(turnSeal(s,3),false);

for (let i=0;i<4;i++) turnSeal(s,0);

assert.deepEqual(getSeals(s),[0,0,0]);

turnSeal(s,0);
turnSeal(s,1);
turnSeal(s,1);
turnSeal(s,2);
turnSeal(s,2);
turnSeal(s,2);

assert.deepEqual(getSeals(s),[1,2,3]);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(getSeals(restored),[1,2,3]);
assert.equal(openTree(restored),true);
assert.equal(openTree(restored),false);
assert.equal(restored.flags.ancientTreeOpened,true);

assert.deepEqual(
    restored.solvedPuzzles,
    ["ancient_tree_seal"]
);

assert.equal(turnSeal(restored,0),false);
assert.equal(resetSeals(restored),false);

assert.ok(treeBackground(s).endsWith(
    "ancient_tree.webp"
));

assert.ok(treeBackground(restored).endsWith(
    "ancient_tree_open.webp"
));

const locked = state();
locked.flags.windTowerSolved = false;

assert.equal(installSeed(locked),false);

const elsewhere = state();
elsewhere.currentScene = "wind_tower";

assert.equal(installSeed(elsewhere),false);

const reset = state();
installSeed(reset);
turnSeal(reset,0);

assert.equal(resetSeals(reset),true);
assert.deepEqual(getSeals(reset),[0,0,0]);

assert.ok(items.golden_seed);
assert.ok(clues.ancient_tree_record);
assert.ok(clues.tree_inner_record);

for (const id of [
    "ancient_tree",
    "ancient_tree_interior",
    "secret_passage"
]) {
    assert.ok(scenes[id]);
    assert.ok(fs.existsSync(scenes[id].background));
}

const entrance = scenes.wind_tower.hotspots.find(
    h => h.id === "enter_ancient_tree"
);

assert.equal(entrance.target,"ancient_tree");
assert.equal(entrance.conditions.flags.windTowerSolved,true);

const door = scenes.ancient_tree.hotspots.find(
    h => h.id === "enter_ancient_tree_interior"
);

assert.equal(door.conditions.flags.ancientTreeOpened,true);

assert.ok(scenes.ancient_tree_interior.hotspots.some(
    h => h.target === "secret_passage"
));

assert.ok(scenes.secret_passage.hotspots.some(
    h => h.target === "ancient_tree_interior"
));

registerAncientTree(scenes);

assert.equal(scenes.wind_tower.hotspots.filter(
    h => h.id === "enter_ancient_tree"
).length,1);

const h = state();
const before = JSON.stringify(h);

assert.equal(
    getAncientTreeHint(h).id,
    "exp-tree-record"
);

assert.equal(JSON.stringify(h),before);

h.discoveredClues.push("ancient_tree_record");

assert.equal(
    getAncientTreeHint(h).id,
    "exp-tree-seed"
);

installSeed(h);

assert.equal(
    getAncientTreeHint(h).id,
    "exp-tree-seals"
);

h.flags.ancientTreeSeals = [1,2,3];

openTree(h);

assert.equal(
    getAncientTreeHint(h).id,
    "exp-tree-open"
);

console.log("[PASS] All 64 combinations checked");
console.log("[PASS] Exactly one solution");
console.log("[PASS] Golden seed installation");
console.log("[PASS] Duplicate prevention");
console.log("[PASS] Scene restrictions");
console.log("[PASS] State serialization");
console.log("[PASS] Background transitions");
console.log("[PASS] Three new scenes");
console.log("[PASS] Hint integration");
console.log("[PASS] Ancient tree tests");