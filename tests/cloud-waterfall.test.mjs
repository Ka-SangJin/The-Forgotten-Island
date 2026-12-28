import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { clues } from "../js/data/clues.js";

import {
    getReflector,
    getAttunedSigils,
    attuneCloudSigil,
    canOperateCloud,
    turnReflector,
    resetReflector,
    traceLight,
    activateCloudAltar,
    chestSymbols,
    getChestSequence,
    canOperateChest,
    pressChestSymbol,
    undoChestSymbol,
    resetChest,
    isChestCorrect,
    openWaterfallChest,
    claimStellarSigil,
    getCloudWaterfallHint
} from "../js/systems/cloud-waterfall.js";

import {
    cloudBackground,
    chestBackground,
    registerCloudWaterfall
} from "../js/data/cloud-waterfall-content.js";

function state() {
    return {
        currentScene:"cloud_altar",
        environment:{
            timeOfDay:"day",
            tide:"high"
        },
        flags:{
            solarSigilClaimed:true,
            lunarSigilClaimed:true
        },
        inventory:[
            "solar_sigil",
            "lunar_sigil"
        ],
        selectedItem:null,
        solvedPuzzles:[],
        discoveredClues:[]
    };
}

function attune(s) {
    s.selectedItem = "solar_sigil";
    assert.equal(attuneCloudSigil(s),true);

    s.selectedItem = "lunar_sigil";
    assert.equal(attuneCloudSigil(s),true);
}

let cloudSolutions = [];

for (let i=0;i<8;i++) {
    const s = state();

    attune(s);
    s.flags.cloudReflector = i;

    if (activateCloudAltar(s)) {
        cloudSolutions.push(i);
    }
}

assert.deepEqual(cloudSolutions,[3]);
assert.equal(traceLight(-1),false);
assert.equal(traceLight(8),false);
assert.equal(traceLight(3),true);

const s = state();

assert.equal(canOperateCloud(s),false);
assert.equal(attuneCloudSigil(s),false);

s.selectedItem = "stellar_sigil";

assert.equal(attuneCloudSigil(s),false);

s.selectedItem = "solar_sigil";

assert.equal(attuneCloudSigil(s),true);
assert.equal(s.selectedItem,null);
assert.equal(canOperateCloud(s),false);

s.selectedItem = "solar_sigil";

assert.equal(attuneCloudSigil(s),false);

s.selectedItem = "lunar_sigil";

assert.equal(attuneCloudSigil(s),true);

assert.deepEqual(
    getAttunedSigils(s),
    ["solar_sigil","lunar_sigil"]
);

assert.deepEqual(
    s.inventory,
    ["solar_sigil","lunar_sigil"]
);

assert.equal(canOperateCloud(s),true);
assert.equal(activateCloudAltar(s),false);

turnReflector(s);
assert.equal(getReflector(s),1);

assert.equal(resetReflector(s),true);
assert.equal(getReflector(s),0);

for (let i=0;i<8;i++) turnReflector(s);

assert.equal(getReflector(s),0);

for (let i=0;i<3;i++) turnReflector(s);

assert.equal(getReflector(s),3);

const restored = JSON.parse(JSON.stringify(s));

restored.environment.timeOfDay = "night";

assert.equal(canOperateCloud(restored),false);
assert.equal(activateCloudAltar(restored),false);

restored.environment.timeOfDay = "day";

assert.equal(activateCloudAltar(restored),true);
assert.equal(activateCloudAltar(restored),false);
assert.equal(turnReflector(restored),false);

assert.deepEqual(
    restored.solvedPuzzles,
    ["cloud_altar_reflection"]
);

assert.deepEqual(
    restored.inventory,
    ["solar_sigil","lunar_sigil"]
);

assert.ok(cloudBackground(s).endsWith(
    "cloud_altar.webp"
));

assert.ok(cloudBackground(restored).endsWith(
    "cloud_altar_activated.webp"
));

const locked = state();

locked.flags.solarSigilClaimed = false;
locked.selectedItem = "solar_sigil";

assert.equal(attuneCloudSigil(locked),false);

const wrongScene = state();

wrongScene.currentScene = "forgotten_home";
wrongScene.selectedItem = "solar_sigil";

assert.equal(attuneCloudSigil(wrongScene),false);

let chestConfigurations = 0;
let chestSolutions = [];

for (const a of chestSymbols) {
    for (const b of chestSymbols) {
        for (const c of chestSymbols) {
            for (const d of chestSymbols) {
                chestConfigurations++;

                const test = {
                    ...state(),
                    currentScene:"waterfall_hideout",
                    flags:{
                        cloudAltarActivated:true,
                        waterfallSequence:[a,b,c,d]
                    }
                };

                if (openWaterfallChest(test)) {
                    chestSolutions.push([a,b,c,d]);
                }
            }
        }
    }
}

assert.equal(chestConfigurations,256);

assert.deepEqual(
    chestSolutions,
    [["mountain","waterfall","tree","moon"]]
);

assert.equal(isChestCorrect(null),false);
assert.equal(isChestCorrect(new Array(4)),false);
assert.equal(isChestCorrect(["moon"]),false);

restored.currentScene = "waterfall_hideout";

assert.equal(canOperateChest(restored),true);
assert.equal(claimStellarSigil(restored),false);
assert.equal(openWaterfallChest(restored),false);

assert.equal(
    pressChestSymbol(restored,"invalid"),
    false
);

assert.equal(undoChestSymbol(restored),false);

pressChestSymbol(restored,"moon");

assert.deepEqual(getChestSequence(restored),["moon"]);

assert.equal(undoChestSymbol(restored),true);

pressChestSymbol(restored,"tree");

assert.equal(resetChest(restored),true);

assert.deepEqual(getChestSequence(restored),[]);

for (const symbol of [
    "mountain","waterfall","tree","moon"
]) {
    assert.equal(
        pressChestSymbol(restored,symbol),
        true
    );
}

assert.equal(
    pressChestSymbol(restored,"moon"),
    false
);

const saved = JSON.parse(JSON.stringify(restored));

assert.equal(openWaterfallChest(saved),true);
assert.equal(openWaterfallChest(saved),false);

assert.equal(claimStellarSigil(saved),true);
assert.equal(claimStellarSigil(saved),false);

assert.deepEqual(
    saved.inventory,
    ["solar_sigil","lunar_sigil","stellar_sigil"]
);

assert.deepEqual(
    saved.solvedPuzzles,
    [
        "cloud_altar_reflection",
        "waterfall_chest_sequence"
    ]
);

assert.equal(saved.flags.stellarSigilClaimed,true);
assert.equal(resetChest(saved),false);
assert.equal(undoChestSymbol(saved),false);

assert.ok(chestBackground(saved).endsWith(
    "waterfall_chest_open.webp"
));

assert.ok(chestBackground(s).endsWith(
    "waterfall_chest_detail.webp"
));

const reload = JSON.parse(JSON.stringify(saved));

assert.equal(claimStellarSigil(reload),false);

for (const id of [
    "cloud_altar",
    "waterfall_hideout"
]) {
    assert.ok(scenes[id]);
    assert.ok(fs.existsSync(scenes[id].background));
}

assert.ok(items.stellar_sigil);
assert.ok(fs.existsSync(items.stellar_sigil.image));

assert.ok(clues.cloud_altar_record);
assert.ok(clues.waterfall_record);

assert.ok(fs.existsSync(cloudBackground(saved)));
assert.ok(fs.existsSync(chestBackground(saved)));

const homePath = scenes.forgotten_home.hotspots.find(
    h => h.id === "forgotten_home_cloud_path"
);

assert.equal(homePath.type,"move");
assert.equal(homePath.target,"cloud_altar");

assert.equal(
    homePath.conditions.flags.solarSigilClaimed,
    true
);

const waterfallPath = scenes.cloud_altar.hotspots.find(
    h => h.id === "enter_waterfall_hideout"
);

assert.equal(waterfallPath.target,"waterfall_hideout");

assert.equal(
    waterfallPath.conditions.flags.cloudAltarActivated,
    true
);

const finalPath = scenes.waterfall_hideout.hotspots.find(
    h => h.id === "waterfall_starlight_path"
);

assert.equal(
    finalPath.conditions.flags.stellarSigilClaimed,
    true
);

assert.ok(scenes.cloud_altar.hotspots.some(
    h => h.target === "forgotten_home"
));

assert.ok(scenes.waterfall_hideout.hotspots.some(
    h => h.target === "cloud_altar"
));

const count = Object.keys(scenes).length;

registerCloudWaterfall(scenes);

assert.equal(Object.keys(scenes).length,count);

const h = state();

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-cloud-record"
);

h.discoveredClues.push("cloud_altar_record");

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-cloud-solar"
);

h.selectedItem = "solar_sigil";
attuneCloudSigil(h);

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-cloud-lunar"
);

h.selectedItem = "lunar_sigil";
attuneCloudSigil(h);

h.environment.timeOfDay = "night";

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-cloud-day"
);

h.environment.timeOfDay = "day";

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-cloud-reflect"
);

h.flags.cloudReflector = 3;
activateCloudAltar(h);

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-cloud-complete"
);

h.currentScene = "waterfall_hideout";

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-waterfall-record"
);

h.discoveredClues.push("waterfall_record");

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-waterfall-sequence"
);

h.flags.waterfallSequence = [
    "mountain","waterfall","tree","moon"
];

openWaterfallChest(h);

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-waterfall-reward"
);

claimStellarSigil(h);

assert.equal(
    getCloudWaterfallHint(h).id,
    "exp-waterfall-complete"
);

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

assert.ok(engine.includes("return openCloudAltarPanel(this);"));
assert.ok(engine.includes("return openWaterfallPanel(this);"));
assert.ok(engine.includes("return openStellarReward(this);"));

console.log("[PASS] All 8 reflector directions");
console.log("[PASS] Unique reflection solution");
console.log("[PASS] Two sigil attunement");
console.log("[PASS] Sigils retained");
console.log("[PASS] Daytime restriction");
console.log("[PASS] All 256 chest configurations");
console.log("[PASS] Unique chest solution");
console.log("[PASS] Sequence undo and reset");
console.log("[PASS] Stellar sigil reward");
console.log("[PASS] Three sigils collected");
console.log("[PASS] Duplicate prevention");
console.log("[PASS] State serialization");
console.log("[PASS] Background transitions");
console.log("[PASS] Scene registration");
console.log("[PASS] Hint integration");
console.log("[PASS] Engine integration");
console.log("Total scenes:",Object.keys(scenes).length);
console.log("[PASS] Cloud and waterfall integration");