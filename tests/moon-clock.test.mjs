import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { clues } from "../js/data/clues.js";

import {
    validPhases,
    getPhases,
    isAligned,
    installGear,
    canOperate,
    turnPhase,
    resetPhases,
    activateMoonClock,
    claimLunarSigil,
    getMoonClockHint
} from "../js/systems/moon-clock.js";

import {
    clockBackground,
    registerMoonClock
} from "../js/data/moon-clock-content.js";

function state() {
    return {
        currentScene:"moon_clock",
        environment:{
            timeOfDay:"night",
            tide:"high"
        },
        flags:{
            rainGardenRestored:true
        },
        inventory:["lost_bronze_gear"],
        selectedItem:"lost_bronze_gear",
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

let combinations = 0;
let solutions = [];

for (let a=0;a<8;a++) {
    for (let b=0;b<8;b++) {
        for (let c=0;c<8;c++) {
            combinations++;

            const s = state();

            installGear(s);
            s.flags.moonClockPhases = [a,b,c];

            if (activateMoonClock(s)) {
                solutions.push([a,b,c]);
            }
        }
    }
}

assert.equal(combinations,512);
assert.deepEqual(solutions,[[1,4,7]]);

assert.equal(validPhases([0,1,8]),false);
assert.equal(validPhases([0,1]),false);
assert.equal(validPhases(new Array(3)),false);
assert.equal(isAligned([1,4,7]),true);

const s = state();

assert.equal(canOperate(s),false);
assert.equal(claimLunarSigil(s),false);

s.selectedItem = null;
assert.equal(installGear(s),false);

s.selectedItem = "lost_bronze_gear";

assert.equal(installGear(s),true);
assert.equal(installGear(s),false);
assert.equal(s.inventory.length,0);
assert.equal(s.selectedItem,null);

assert.equal(canOperate(s),true);
assert.equal(activateMoonClock(s),false);

assert.equal(turnPhase(s,-1),false);
assert.equal(turnPhase(s,3),false);

for (let i=0;i<8;i++) turnPhase(s,0);

assert.deepEqual(getPhases(s),[0,0,0]);

turnPhase(s,0);

for (let i=0;i<4;i++) turnPhase(s,1);
for (let i=0;i<7;i++) turnPhase(s,2);

assert.deepEqual(getPhases(s),[1,4,7]);

const restored = JSON.parse(JSON.stringify(s));

assert.deepEqual(getPhases(restored),[1,4,7]);

restored.environment.timeOfDay = "day";

assert.equal(canOperate(restored),false);
assert.equal(activateMoonClock(restored),false);

restored.environment.timeOfDay = "night";

assert.equal(activateMoonClock(restored),true);
assert.equal(activateMoonClock(restored),false);

assert.equal(restored.flags.moonClockActivated,true);

assert.deepEqual(
    restored.solvedPuzzles,
    ["moon_clock_alignment"]
);

assert.equal(claimLunarSigil(restored),true);
assert.equal(claimLunarSigil(restored),false);

assert.deepEqual(
    restored.inventory,
    ["lunar_sigil"]
);

assert.equal(restored.flags.lunarSigilClaimed,true);
assert.equal(turnPhase(restored,0),false);
assert.equal(resetPhases(restored),false);

const saved = JSON.parse(JSON.stringify(restored));

assert.equal(claimLunarSigil(saved),false);
assert.deepEqual(saved.inventory,["lunar_sigil"]);

assert.ok(clockBackground(s).endsWith(
    "moonlit_clock_chamber.webp"
));

assert.ok(clockBackground(restored).endsWith(
    "moonlit_clock_chamber_activated.webp"
));

const locked = state();
locked.flags.rainGardenRestored = false;

assert.equal(installGear(locked),false);

const elsewhere = state();
elsewhere.currentScene = "rain_garden";

assert.equal(installGear(elsewhere),false);

const daytime = state();
daytime.environment.timeOfDay = "day";

assert.equal(installGear(daytime),true);
assert.equal(canOperate(daytime),false);

const reset = state();

installGear(reset);
turnPhase(reset,0);

assert.equal(resetPhases(reset),true);
assert.deepEqual(getPhases(reset),[0,0,0]);

assert.ok(scenes.moon_clock);
assert.ok(items.lunar_sigil);
assert.ok(clues.moon_clock_record);

assert.ok(fs.existsSync(items.lunar_sigil.image));
assert.ok(fs.existsSync(clockBackground(s)));
assert.ok(fs.existsSync(clockBackground(restored)));

const path = scenes.rain_garden.hotspots.find(
    h => h.id === "rain_garden_clock_path"
);

assert.equal(path.type,"move");
assert.equal(path.target,"moon_clock");
assert.equal(path.conditions.flags.rainGardenRestored,true);

assert.ok(scenes.moon_clock.hotspots.some(
    h => h.target === "rain_garden"
));

const reward = scenes.moon_clock.hotspots.find(
    h => h.id === "claim_lunar_sigil"
);

assert.equal(
    reward.conditions.flags.moonClockActivated,
    true
);

assert.equal(
    reward.conditions.flags.lunarSigilClaimed,
    false
);

const exit = scenes.moon_clock.hotspots.find(
    h => h.id === "moon_clock_memory_path"
);

assert.equal(
    exit.conditions.flags.lunarSigilClaimed,
    true
);

const count = scenes.moon_clock.hotspots.length;

registerMoonClock(scenes);

assert.equal(scenes.moon_clock.hotspots.length,count);

const h = state();

assert.equal(getMoonClockHint(h).id,"exp-clock-record");

h.discoveredClues.push("moon_clock_record");

assert.equal(getMoonClockHint(h).id,"exp-clock-gear");

installGear(h);
h.environment.timeOfDay = "day";

assert.equal(getMoonClockHint(h).id,"exp-clock-night");

h.environment.timeOfDay = "night";

assert.equal(getMoonClockHint(h).id,"exp-clock-phases");

h.flags.moonClockPhases = [1,4,7];

activateMoonClock(h);

assert.equal(getMoonClockHint(h).id,"exp-clock-reward");

claimLunarSigil(h);

assert.equal(getMoonClockHint(h).id,"exp-clock-complete");

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

assert.ok(engine.includes("return openMoonClock(this);"));
assert.ok(engine.includes("return collectLunarSigil(this);"));

console.log("[PASS] All 512 configurations checked");
console.log("[PASS] Exactly one solution");
console.log("[PASS] Gear installation");
console.log("[PASS] Night restriction");
console.log("[PASS] Phase rotation");
console.log("[PASS] Lunar sigil reward");
console.log("[PASS] Duplicate prevention");
console.log("[PASS] State serialization");
console.log("[PASS] Background transitions");
console.log("[PASS] Scene registration");
console.log("[PASS] Engine integration");
console.log("[PASS] Hint integration");
console.log("[PASS] Moon clock tests");