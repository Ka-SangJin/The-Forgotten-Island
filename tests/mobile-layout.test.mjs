import assert from "node:assert/strict";
import fs from "node:fs";

import {
    getLayoutMode,
    getSceneSize,
    installMobileLayout
} from "../js/ui/mobile-layout.js";

assert.equal(
    getLayoutMode(1920,1080,false).mobile,
    false
);

assert.equal(
    getLayoutMode(1366,768,false).mobile,
    false
);

console.log("[PASS] Desktop layout");

for (const [w,h] of [
    [320,568],
    [375,667],
    [390,844],
    [430,932]
]) {
    const mode = getLayoutMode(w,h,true);

    assert.equal(mode.mobile,true);
    assert.equal(mode.landscape,false);
    assert.equal(mode.recommendLandscape,true);
}

console.log("[PASS] Mobile portrait layouts");

for (const [w,h] of [
    [568,320],
    [667,375],
    [844,390],
    [932,430]
]) {
    const mode = getLayoutMode(w,h,true);

    assert.equal(mode.mobile,true);
    assert.equal(mode.landscape,true);
    assert.equal(mode.compact,true);
    assert.equal(mode.recommendLandscape,false);
}

console.log("[PASS] Mobile landscape layouts");

assert.equal(
    getLayoutMode(820,1180,true).mobile,
    true
);

assert.equal(
    getLayoutMode(1180,820,true).mobile,
    true
);

console.log("[PASS] Tablet layouts");

for (const [w,h] of [
    [320,200],
    [390,844],
    [844,220],
    [1920,1080],
    [1024,768]
]) {
    const size = getSceneSize(w,h);

    assert.ok(size.width<=w+.00001);
    assert.ok(size.height<=h+.00001);

    assert.ok(
        Math.abs(
            size.width/size.height-16/9
        )<.00001
    );
}

console.log("[PASS] Scene aspect ratio");

assert.deepEqual(
    getSceneSize(0,100),
    {width:0,height:0}
);

assert.equal(
    installMobileLayout(),
    false
);

console.log("[PASS] Safe non-browser fallback");

const css = fs.readFileSync(
    "css/mobile.css","utf8"
);

const html = fs.readFileSync(
    "index.html","utf8"
);

const main = fs.readFileSync(
    "js/main.js","utf8"
);

const mobile = fs.readFileSync(
    "js/ui/mobile-layout.js","utf8"
);

assert.ok(html.includes("viewport-fit=cover"));
assert.ok(html.includes("./css/mobile.css"));

assert.ok(
    !html.includes("user-scalable=no")
);

assert.ok(
    !html.includes("maximum-scale=1")
);

console.log("[PASS] Mobile viewport and accessibility");

assert.ok(css.includes("aspect-ratio:16 / 9"));
assert.ok(css.includes("background-size:100% 100%"));
assert.ok(css.includes("#inspection-hotspots"));
assert.ok(css.includes("inset:0"));

console.log("[PASS] Hotspot geometry stylesheet");

assert.ok(css.includes("overflow-x:auto"));
assert.ok(css.includes("touch-action:pan-x"));
assert.ok(css.includes("flex:0 0 56px"));

console.log("[PASS] Scrollable inventory");

assert.ok(css.includes("safe-area-inset-top"));
assert.ok(css.includes("safe-area-inset-bottom"));
assert.ok(css.includes("safe-area-inset-left"));
assert.ok(css.includes("safe-area-inset-right"));

console.log("[PASS] Device safe areas");

assert.ok(css.includes("100dvh"));
assert.ok(css.includes("dialog"));
assert.ok(css.includes("overflow-y:auto"));
assert.ok(css.includes(".notebook-pages"));

console.log("[PASS] Responsive dialog rules");

assert.ok(
    css.includes(
        "#scene:not(.debug-mode) .hotspot"
    )
);

assert.ok(
    css.includes(
        "border-color:transparent !important"
    )
);

console.log("[PASS] Clean exploration mode preserved");

assert.ok(
    mobile.includes("scene.before(gameHeader)")
);

assert.ok(
    mobile.includes("scene.prepend(gameHeader)")
);

assert.ok(
    mobile.includes("header.append(audioButton)")
);

assert.ok(
    mobile.includes(
        "document.body.append(audioButton)"
    )
);

console.log("[PASS] Responsive header integration");

assert.ok(
    mobile.includes('"orientationchange"')
);

assert.ok(
    mobile.includes('"resize"')
);

assert.ok(
    mobile.includes("MutationObserver")
);

assert.ok(
    main.includes("installMobileLayout();")
);

console.log("[PASS] Automatic layout updates");

console.log("ALL TESTS PASSED");