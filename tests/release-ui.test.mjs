import assert from "node:assert/strict";
import fs from "node:fs";

const renderer = fs.readFileSync(
    "js/ui/renderer.js","utf8"
);

const main = fs.readFileSync(
    "js/main.js","utf8"
);

const css = fs.readFileSync(
    "css/release.css","utf8"
);

const html = fs.readFileSync(
    "index.html","utf8"
);

assert.ok(renderer.includes("let debugMode = false;"));
assert.ok(renderer.includes("setDebugMode(false);"));
assert.ok(main.includes('debugButton.textContent = "DEV OFF";'));

console.log("[PASS] Default exploration mode");

assert.ok(renderer.includes("setDebugMode(!debugMode)"));
assert.ok(renderer.includes('removeAttribute("title")'));
assert.ok(renderer.includes('getAttribute("aria-label")'));

console.log("[PASS] Developer mode toggle");
console.log("[PASS] Tooltip visibility");

assert.ok(
    css.includes(
        "#scene:not(.debug-mode) .hotspot-symbol"
    )
);

assert.ok(
    css.includes(
        "#scene:not(.debug-mode) .hotspot-label"
    )
);

assert.ok(css.includes("display:none !important"));
assert.ok(css.includes("border-color:transparent !important"));
assert.ok(css.includes("background:transparent !important"));

console.log("[PASS] Hidden exploration markers");

assert.ok(
    renderer.includes(
        'button.addEventListener("click"'
    )
);

assert.ok(renderer.includes("onInteraction(hotspot)"));
assert.ok(renderer.includes("hotspot.width"));
assert.ok(renderer.includes("hotspot.height"));
assert.ok(renderer.includes("isHotspotVisible(hotspot)"));

console.log("[PASS] Existing hotspot interactions preserved");

assert.ok(
    css.includes(
        "#scene:not(.debug-mode) .scene-item-image"
    )
);

assert.ok(css.includes("cursor:zoom-in"));
assert.ok(css.includes("cursor:grab"));
assert.ok(css.includes("cursor:crosshair"));

console.log("[PASS] Item visibility and interaction cursors");

assert.ok(
    main.includes(
        'document.querySelector("dialog[open]")'
    )
);

assert.ok(
    main.includes(
        'debugButton.setAttribute('
    )
);

assert.ok(css.includes(".hotspot:focus-visible"));
assert.ok(css.includes("prefers-reduced-motion:reduce"));

console.log("[PASS] Dialog keyboard protection");
console.log("[PASS] Accessibility support");

for (const selector of [
    "#game-header",
    "#inventory",
    "#item-detail-panel",
    "#message:not(:empty)",
    "#notebook-panel"
]) {
    assert.ok(css.includes(selector));
}

assert.ok(html.includes("./css/release.css"));
assert.ok(css.includes("release-dialog-in"));
assert.ok(css.includes("max-width:600px"));

console.log("[PASS] Release UI stylesheet");
console.log("[PASS] Smooth dialog animation");
console.log("[PASS] Responsive UI rules");

console.log("ALL TESTS PASSED");