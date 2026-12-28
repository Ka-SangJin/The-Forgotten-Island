import assert from "node:assert/strict";
import fs from "node:fs";

import {
    TOUCH_THRESHOLD,
    SUPPRESSION_TIME,
    isDrag,
    TouchGuard,
    installMobileTouch
} from "../js/ui/mobile-touch.js";

assert.equal(TOUCH_THRESHOLD,12);
assert.equal(SUPPRESSION_TIME,450);

assert.equal(isDrag(0,0,0,0),false);
assert.equal(isDrag(0,0,5,5),false);
assert.equal(isDrag(0,0,12,0),true);
assert.equal(isDrag(0,0,0,12),true);
assert.equal(isDrag(0,0,-20,0),true);

console.log("[PASS] Touch movement threshold");

const guard = new TouchGuard();

guard.begin(1,100,100);

assert.equal(
    guard.end(1,103,102,1000),
    false
);

assert.equal(
    guard.shouldBlock(1001),
    false
);

console.log("[PASS] Normal tap preserved");

guard.begin(2,100,100);

assert.equal(
    guard.move(2,150,100),
    true
);

assert.equal(
    guard.end(2,160,100,2000),
    true
);

assert.equal(guard.shouldBlock(2001),true);
assert.equal(guard.shouldBlock(2449),true);
assert.equal(guard.shouldBlock(2450),false);

console.log("[PASS] Swipe click suppression");

guard.begin(3,100,100);
guard.move(3,150,100);

assert.equal(
    guard.end(3,100,100,3000),
    true
);

console.log("[PASS] Drag returning to origin");

guard.begin(4,100,100);

assert.equal(
    guard.cancel(4,4000),
    true
);

assert.equal(guard.shouldBlock(4001),true);

console.log("[PASS] Cancelled touch protection");

guard.begin(5,100,100);

assert.equal(
    guard.shouldBlock(4002),
    false
);

assert.equal(
    guard.move(99,300,300),
    false
);

assert.equal(
    guard.end(99,300,300,4003),
    false
);

assert.equal(
    guard.end(5,101,101,4004),
    false
);

console.log("[PASS] New tap and pointer isolation");

guard.begin(6,0,0);
guard.cancel(6,5000);
guard.reset();

assert.equal(guard.active,null);
assert.equal(guard.shouldBlock(5001),false);

console.log("[PASS] Touch state reset");

assert.equal(installMobileTouch(),false);

console.log("[PASS] Safe non-browser fallback");

const css = fs.readFileSync(
    "css/mobile.css","utf8"
);

const main = fs.readFileSync(
    "js/main.js","utf8"
);

const engine = fs.readFileSync(
    "js/core/engine.js","utf8"
);

const inventory = fs.readFileSync(
    "js/ui/inventory-ui.js","utf8"
);

const touch = fs.readFileSync(
    "js/ui/mobile-touch.js","utf8"
);

for (const id of [
    "game-screen",
    "title-screen",
    "mobile-orientation-notice",
    "item-detail-modal",
    "inspection-view"
]) {
    assert.ok(css.includes(`#${id}[hidden]`));
}

assert.ok(css.includes("display:none !important"));

console.log("[PASS] Hidden screen protection");

assert.ok(
    inventory.includes(
        "inventorySlots.scrollLeft = previousScroll"
    )
);

assert.ok(
    css.includes(
        "touch-action:pan-x pan-y pinch-zoom"
    )
);

console.log("[PASS] Inventory scrolling");

assert.ok(
    engine.includes(
        'document.querySelector("dialog[open]")'
    )
);

assert.match(
    engine,
    /finally\s*\{\s*this\.transitioning = false;/
);

console.log("[PASS] Dialog and transition protection");

assert.ok(touch.includes('"pointercancel"'));
assert.ok(touch.includes('"orientationchange"'));
assert.ok(touch.includes('"visibilitychange"'));
assert.ok(touch.includes("stopImmediatePropagation"));

console.log("[PASS] Mobile event integration");

assert.ok(main.includes("installMobileTouch();"));
assert.ok(main.includes('"visibilitychange"'));
assert.ok(main.includes("checkpoint();"));

console.log("[PASS] Existing automatic save preserved");

assert.ok(css.includes("#relic-panel:not([hidden])"));
assert.ok(css.includes("dialog[open]"));
assert.ok(css.includes("overscroll-behavior:contain"));
assert.ok(css.includes("#craft-options"));

console.log("[PASS] Responsive puzzle panels");

assert.ok(
    css.includes(
        "#scene:not(.debug-mode) .hotspot:active"
    )
);

console.log("[PASS] Clean touch exploration");

console.log("ALL TESTS PASSED");