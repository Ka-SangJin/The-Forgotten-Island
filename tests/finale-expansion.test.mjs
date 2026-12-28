import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    endings,
    endingRequirements,
    availableEndings,
    getEndingProgress
} from "../js/data/island-endings.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    endingImages,
    getEndingPresentation,
    getEndingCollection,
    hasCompletedExpansion,
    recordEnding,
    registerFinaleExpansion
} from "../js/data/finale-expansion.js";

const ids = endingRequirements.map(e=>e.id);

assert.equal(ids.length,7);

let configurations = 0;
let trueEndings = 0;

for (let mask=0;mask<128;mask++) {
    const clues = ids.filter(
        (_,i) => mask & (1<<i)
    );

    const choices = availableEndings(clues);

    configurations++;

    assert.ok(choices.some(e=>e.id==="return"));
    assert.ok(choices.some(e=>e.id==="stay"));

    if (choices.some(e=>e.id==="release")) {
        trueEndings++;
        assert.equal(mask,127);
    }
}

assert.equal(configurations,128);
assert.equal(trueEndings,1);

const s = createInitialState();

assert.equal(hasCompletedExpansion(s),false);

assert.equal(
    getEndingCollection(s).filter(e=>e.unlocked).length,
    0
);

for (const ending of endings) {
    const presentation = getEndingPresentation(ending,s);

    assert.ok(presentation);
    assert.ok(fs.existsSync(presentation.image));
    assert.equal(presentation.expanded,false);
    assert.equal(presentation.epilogue,"");
    assert.equal(presentation.text,ending.text);
}

assert.equal(
    getEndingPresentation({id:"invalid"},s),
    null
);

s.flags.expansionCompleted = true;

assert.equal(hasCompletedExpansion(s),false);

s.flags.lastShoreCompleted = true;

assert.equal(hasCompletedExpansion(s),false);

s.flags.starlightActivated = true;

assert.equal(hasCompletedExpansion(s),true);

for (const ending of endings) {
    const presentation = getEndingPresentation(ending,s);

    assert.equal(presentation.expanded,true);
    assert.ok(presentation.epilogue.length>0);
    assert.equal(presentation.image,endingImages[ending.id]);
}

assert.equal(availableEndings([]).length,2);

assert.equal(
    availableEndings(ids).length,
    3
);

assert.equal(getEndingProgress(ids).ready,true);

assert.equal(recordEnding(s,"invalid"),false);
assert.equal(recordEnding(s,"return"),true);
assert.equal(recordEnding(s,"return"),true);

assert.deepEqual(
    s.flags.completedEndings,
    ["return"]
);

assert.equal(recordEnding(s,"stay"),true);
assert.equal(recordEnding(s,"release"),true);

assert.deepEqual(
    s.flags.completedEndings,
    ["return","stay","release"]
);

assert.equal(s.flags.trueEndingCompleted,true);
assert.equal(s.flags.lastCompletedEnding,"release");

assert.equal(
    getEndingCollection(s).filter(e=>e.unlocked).length,
    3
);

const restored = JSON.parse(JSON.stringify(s));

assert.equal(
    getEndingCollection(restored)
        .filter(e=>e.unlocked).length,
    3
);

assert.equal(hasCompletedExpansion(restored),true);

const fresh = createInitialState();

assert.equal(
    getEndingCollection(fresh)
        .filter(e=>e.unlocked).length,
    0
);

const path = scenes.last_shore.hotspots.find(
    h=>h.id==="last_shore_final_path"
);

assert.equal(path.type,"move");
assert.equal(path.target,"sunken_core");

assert.equal(
    path.conditions.flags.lastShoreCompleted,
    true
);

const back = scenes.sunken_core.hotspots.find(
    h=>h.id==="return_to_last_shore"
);

assert.ok(back);
assert.equal(back.target,"last_shore");

assert.equal(
    back.conditions.flags.lastShoreCompleted,
    true
);

assert.ok(scenes.sunken_core.hotspots.some(
    h=>h.id==="final_device_restored"
));

registerFinaleExpansion(scenes);

assert.equal(
    scenes.sunken_core.hotspots.filter(
        h=>h.id==="return_to_last_shore"
    ).length,
    1
);

assert.ok(fs.existsSync(
    "./assets/endings/credits_background.webp"
));

const ui = fs.readFileSync(
    "js/ui/island-finale.js","utf8"
);

assert.ok(ui.includes("getEndingPresentation"));
assert.ok(ui.includes("recordEnding(s,result.id)"));
assert.ok(ui.includes("showCredits"));
assert.ok(ui.includes("onFinish?.(result.id)"));

console.log("================================");
console.log("Finale Expansion Integration Test");
console.log("================================");
console.log("[PASS] Original seven memories preserved");
console.log("[PASS] All 128 memory combinations");
console.log("[PASS] Exactly one true ending combination");
console.log("[PASS] Three ending images");
console.log("[PASS] Three expansion epilogues");
console.log("[PASS] Expansion prerequisites");
console.log("[PASS] Ending collection");
console.log("[PASS] Duplicate ending prevention");
console.log("[PASS] State serialization");
console.log("[PASS] New game reset");
console.log("[PASS] Last shore to island core");
console.log("[PASS] Return path");
console.log("[PASS] Original finale device preserved");
console.log("[PASS] Credits image");
console.log("[PASS] Finale UI integration");
console.log("Total scenes:",Object.keys(scenes).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");