import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { clues } from "../js/data/clues.js";

import {
    validGates,
    getGates,
    getPorts,
    traceFlow,
    canOperate,
    turnGate,
    resetGates,
    restoreRainGarden,
    getRainGardenHint
} from "../js/systems/rain-garden.js";

import {
    registerRainGarden
} from "../js/data/rain-garden-content.js";

function state() {
    return {
        currentScene:"rain_garden",
        environment:{
            timeOfDay:"day",
            tide:"high"
        },
        flags:{
            floodgateOpened:true
        },
        inventory:[],
        selectedItem:null,
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

let combinations = 0;
let solutions = [];

for (let a=0;a<4;a++) {
    for (let b=0;b<4;b++) {
        for (let c=0;c<4;c++) {
            combinations++;

            const s = state();

            s.flags.rainGardenGates = [a,b,c];

            if (restoreRainGarden(s)) {
                solutions.push([a,b,c]);
            }
        }
    }
}

assert.equal(combinations,64);
assert.deepEqual(solutions,[[0,0,0]]);

assert.equal(validGates([0,1,4]),false);
assert.equal(validGates([0,1]),false);
assert.equal(validGates(new Array(3)),false);

assert.equal(getPorts(-1,0),null);
assert.equal(getPorts(0,4),null);

assert.deepEqual(getPorts(0,0),[3,2]);
assert.deepEqual(getPorts(1,0),[0,1]);
assert.deepEqual(getPorts(2,0),[3,0]);

assert.equal(traceFlow([1,0,0]).reached,0);
assert.equal(traceFlow([0,1,0]).reached,1);
assert.equal(traceFlow([0,0,1]).reached,2);

assert.equal(traceFlow([0,0,0]).reached,3);
assert.equal(traceFlow([0,0,0]).connected,true);
assert.equal(traceFlow(null).connected,false);

const s = state();

assert.equal(canOperate(s),true);
assert.deepEqual(getGates(s),[1,1,1]);
assert.equal(restoreRainGarden(s),false);

assert.equal(turnGate(s,-1),false);
assert.equal(turnGate(s,3),false);

for (let i=0;i<3;i++) {
    for (let j=0;j<3;j++) {
        assert.equal(turnGate(s,i),true);
    }
}

assert.deepEqual(getGates(s),[0,0,0]);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(getGates(restored),[0,0,0]);

const environment = JSON.stringify(restored.environment);

assert.equal(restoreRainGarden(restored),true);
assert.equal(restoreRainGarden(restored),false);
assert.equal(restored.flags.rainGardenRestored,true);

assert.deepEqual(
    restored.solvedPuzzles,
    ["rain_garden_flow"]
);

assert.equal(
    JSON.stringify(restored.environment),
    environment
);

assert.equal(turnGate(restored,0),false);
assert.equal(resetGates(restored),false);

const locked = state();

locked.flags.floodgateOpened = false;
locked.flags.rainGardenGates = [0,0,0];

assert.equal(canOperate(locked),false);
assert.equal(restoreRainGarden(locked),false);

const elsewhere = state();

elsewhere.currentScene = "forgotten_floodgate";

assert.equal(canOperate(elsewhere),false);

const reset = state();

turnGate(reset,0);
assert.equal(resetGates(reset),true);
assert.deepEqual(getGates(reset),[1,1,1]);

assert.ok(scenes.rain_garden);
assert.ok(clues.rain_garden_record);
assert.ok(fs.existsSync(scenes.rain_garden.background));

const path = scenes.forgotten_floodgate.hotspots.find(
    h => h.id === "floodgate_garden_path"
);

assert.equal(path.type,"move");
assert.equal(path.target,"rain_garden");
assert.equal(path.conditions.flags.floodgateOpened,true);

assert.ok(scenes.rain_garden.hotspots.some(
    h => h.target === "forgotten_floodgate"
));

const clockPath = scenes.rain_garden.hotspots.find(
    h => h.id === "rain_garden_clock_path"
);

assert.equal(
    clockPath.conditions.flags.rainGardenRestored,
    true
);

const count = scenes.rain_garden.hotspots.length;

registerRainGarden(scenes);

assert.equal(
    scenes.rain_garden.hotspots.length,
    count
);

const h = state();
const before = JSON.stringify(h);

assert.equal(
    getRainGardenHint(h).id,
    "exp-rain-record"
);

assert.equal(JSON.stringify(h),before);

h.discoveredClues.push("rain_garden_record");

assert.equal(
    getRainGardenHint(h).id,
    "exp-rain-flow"
);

h.flags.rainGardenGates = [0,0,0];

assert.equal(
    getRainGardenHint(h).id,
    "exp-rain-ready"
);

restoreRainGarden(h);

assert.equal(
    getRainGardenHint(h).id,
    "exp-rain-complete"
);

console.log("[PASS] All 64 combinations checked");
console.log("[PASS] Exactly one solution");
console.log("[PASS] Sequential water flow");
console.log("[PASS] Gate rotation");
console.log("[PASS] Floodgate prerequisite");
console.log("[PASS] Environment independence");
console.log("[PASS] State serialization");
console.log("[PASS] Scene registration");
console.log("[PASS] Hint integration");
console.log("[PASS] Rain garden tests");