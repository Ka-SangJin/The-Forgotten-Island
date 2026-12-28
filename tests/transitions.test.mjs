import assert from "node:assert/strict";
import fs from "node:fs";

import {
    transitionProfiles,
    getTransitionProfile,
    prefersReducedMotion,
    preloadImage,
    preloadImages,
    animateOpacity,
    isScreenTransitioning
} from "../js/systems/transitions.js";

const expected = {
    move:800,
    inspect:400,
    dayNight:1200,
    tide:900,
    start:1000,
    title:800,
    puzzle:600,
    ending:1500
};

for (const [type,total] of Object.entries(expected)) {
    const profile = getTransitionProfile(type);

    assert.equal(
        profile.out+profile.in,
        total
    );

    assert.deepEqual(
        getTransitionProfile(type,true),
        {out:0,in:0}
    );
}

assert.equal(
    Object.keys(transitionProfiles).length,
    8
);

assert.deepEqual(
    getTransitionProfile("invalid"),
    getTransitionProfile("move")
);

console.log("[PASS] Transition timing profiles");
console.log("[PASS] Reduced motion support");

assert.equal(prefersReducedMotion(),false);

assert.equal(
    await preloadImage(null),
    false
);

assert.equal(
    await preloadImage("test.webp"),
    false
);

assert.deepEqual(
    await preloadImages([]),
    []
);

console.log("[PASS] Safe non-browser execution");

let imageCount = 0;

globalThis.Image = class {
    constructor() {
        imageCount++;
    }

    set src(value) {
        queueMicrotask(()=>{
            if (value==="missing.webp") {
                this.onerror?.();
            } else if (value!=="timeout.webp") {
                this.onload?.();
            }
        });
    }

    decode() {
        return Promise.resolve();
    }
};

const results = await Promise.all([
    preloadImage("scene.webp"),
    preloadImage("scene.webp"),
    preloadImage("scene.webp")
]);

assert.deepEqual(
    results,
    [true,true,true]
);

assert.equal(imageCount,1);

console.log("[PASS] Image cache deduplication");

assert.equal(
    await preloadImage("missing.webp"),
    false
);

assert.equal(
    await preloadImage("timeout.webp",10),
    false
);

console.log("[PASS] Missing image recovery");
console.log("[PASS] Image loading timeout");

delete globalThis.Image;

const element = {
    style:{}
};

await animateOpacity(element,0,1,0);

assert.equal(element.style.opacity,"1");

await animateOpacity(element,1,0,0);

assert.equal(element.style.opacity,"0");

assert.equal(isScreenTransitioning(),false);

console.log("[PASS] Safe animation fallback");

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

const renderer = fs.readFileSync(
    "js/ui/renderer.js","utf8"
);

const main = fs.readFileSync(
    "js/main.js","utf8"
);

const css = fs.readFileSync(
    "css/release.css","utf8"
);

assert.ok(engine.includes("await fadeOut(type)"));
assert.ok(engine.includes("await fadeIn(type)"));
assert.ok(engine.includes('"dayNight" : "tide"'));

assert.ok(renderer.includes("preloadNeighbors"));
assert.ok(renderer.includes("waitForBackground"));
assert.ok(renderer.includes("cinematicBackground"));

assert.ok(main.includes("transitionScreen(async"));
assert.ok(main.includes("isScreenTransitioning()"));

assert.ok(css.includes("cinematic-screen-overlay"));
assert.ok(css.includes("prefers-reduced-motion"));

console.log("[PASS] Engine transition integration");
console.log("[PASS] Neighbor image preloading");
console.log("[PASS] Title transition integration");
console.log("[PASS] Cinematic stylesheet");

console.log("ALL TESTS PASSED");