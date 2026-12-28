import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { clues } from "../js/data/clues.js";

import {
    validControls,
    getControls,
    waterLevels,
    isBalanced,
    canOperate,
    turnControl,
    resetControls,
    openFloodgate,
    getFloodgateHint
} from "../js/systems/floodgate.js";

import {
    floodgateBackground,
    registerFloodgate
} from "../js/data/floodgate-content.js";

function state() {
    return {
        currentScene:"forgotten_floodgate",
        environment:{
            timeOfDay:"day",
            tide:"high"
        },
        flags:{
            ancientTreeOpened:true
        },
        inventory:[],
        selectedItem:null,
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

let combinations = 0;
let solutions = [];

for (let a=0;a<5;a++) {
    for (let b=0;b<5;b++) {
        for (let c=0;c<5;c++) {
            combinations++;

            const s = state();

            s.flags.floodgateControls = [a,b,c];

            if (openFloodgate(s)) {
                solutions.push([a,b,c]);

                assert.equal(s.flags.floodgateOpened,true);
                assert.equal(s.environment.tide,"high");
            }
        }
    }
}

assert.equal(combinations,125);
assert.deepEqual(solutions,[[2,0,4]]);

assert.deepEqual(waterLevels([2,0,4]),[2,4,1]);
assert.equal(isBalanced([2,0,4]),true);

assert.equal(validControls([0,1,5]),false);
assert.equal(validControls([0,1]),false);
assert.equal(validControls(new Array(3)),false);
assert.equal(validControls([0,1,1.5]),false);

assert.equal(waterLevels(null),null);
assert.equal(isBalanced(null),false);

const s = state();

assert.equal(canOperate(s),true);
assert.equal(openFloodgate(s),false);

assert.equal(turnControl(s,-1),false);
assert.equal(turnControl(s,3),false);

turnControl(s,0);

assert.deepEqual(getControls(s),[1,0,0]);
assert.deepEqual(waterLevels(getControls(s)),[1,0,1]);

assert.equal(resetControls(s),true);
assert.deepEqual(getControls(s),[0,0,0]);

for (let i=0;i<5;i++) turnControl(s,0);

assert.deepEqual(getControls(s),[0,0,0]);

turnControl(s,0);
turnControl(s,0);

for (let i=0;i<4;i++) turnControl(s,2);

assert.deepEqual(getControls(s),[2,0,4]);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(getControls(restored),[2,0,4]);

const environment = JSON.stringify(restored.environment);

assert.equal(openFloodgate(restored),true);
assert.equal(openFloodgate(restored),false);

assert.equal(
    JSON.stringify(restored.environment),
    environment
);

assert.deepEqual(
    restored.solvedPuzzles,
    ["forgotten_floodgate_balance"]
);

assert.equal(turnControl(restored,0),false);
assert.equal(resetControls(restored),false);

assert.ok(floodgateBackground(s).endsWith(
    "forgotten_floodgate.webp"
));

assert.ok(floodgateBackground(restored).endsWith(
    "forgotten_floodgate_open.webp"
));

const low = state();

low.environment.tide = "low";
low.environment.timeOfDay = "night";
low.flags.floodgateControls = [2,0,4];

assert.equal(openFloodgate(low),true);
assert.equal(low.environment.tide,"low");
assert.equal(low.environment.timeOfDay,"night");

const locked = state();

locked.flags.ancientTreeOpened = false;
locked.flags.floodgateControls = [2,0,4];

assert.equal(canOperate(locked),false);
assert.equal(openFloodgate(locked),false);

const elsewhere = state();

elsewhere.currentScene = "secret_passage";

assert.equal(canOperate(elsewhere),false);

assert.ok(scenes.forgotten_floodgate);
assert.ok(clues.floodgate_record);

assert.ok(fs.existsSync(
    scenes.forgotten_floodgate.background
));

assert.ok(fs.existsSync(
    floodgateBackground(restored)
));

const path = scenes.secret_passage.hotspots.find(
    h => h.id === "secret_floodgate_path"
);

assert.equal(path.type,"move");
assert.equal(path.target,"forgotten_floodgate");

assert.equal(
    path.conditions.flags.ancientTreeOpened,
    true
);

assert.ok(scenes.forgotten_floodgate.hotspots.some(
    h => h.target === "secret_passage"
));

const garden = scenes.forgotten_floodgate.hotspots.find(
    h => h.id === "floodgate_garden_path"
);

assert.equal(garden.conditions.flags.floodgateOpened,true);

const count = scenes.forgotten_floodgate.hotspots.length;

registerFloodgate(scenes);

assert.equal(
    scenes.forgotten_floodgate.hotspots.length,
    count
);

const h = state();
const before = JSON.stringify(h);

assert.equal(
    getFloodgateHint(h).id,
    "exp-floodgate-record"
);

assert.equal(JSON.stringify(h),before);

h.discoveredClues.push("floodgate_record");

assert.equal(
    getFloodgateHint(h).id,
    "exp-floodgate-balance"
);

h.flags.floodgateControls = [2,0,4];

assert.equal(
    getFloodgateHint(h).id,
    "exp-floodgate-ready"
);

openFloodgate(h);

assert.equal(
    getFloodgateHint(h).id,
    "exp-floodgate-open"
);

console.log("[PASS] All 125 combinations checked");
console.log("[PASS] Exactly one solution");
console.log("[PASS] Linked water channels");
console.log("[PASS] Environment independence");
console.log("[PASS] Ancient tree prerequisite");
console.log("[PASS] State serialization");
console.log("[PASS] Background transitions");
console.log("[PASS] Scene registration");
console.log("[PASS] Hint integration");
console.log("[PASS] Floodgate tests");