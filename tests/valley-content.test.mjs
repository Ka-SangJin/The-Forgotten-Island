import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";

import {
    registerValley,
    bridgeBackground,
    greenhouseBackground
} from "../js/data/valley-content.js";

let passed = 0;

function test(name, fn) {
    fn();
    passed++;
    console.log("PASS:", name);
}

test("New scenes registered", () => {
    for (const id of [
        "mist_bridge",
        "mist_greenhouse",
        "greenhouse_interior"
    ]) {
        assert.ok(scenes[id]);
    }
});

test("Forest connection", () => {
    assert.ok(
        scenes.forest_03.hotspots.some(
            h => h.target === "mist_bridge"
        )
    );
});

test("Existing temple route preserved", () => {
    assert.ok(
        scenes.forest_03.hotspots.some(
            h => h.target === "temple_01"
        )
    );
});

test("Broken bridge background", () => {
    assert.match(
        bridgeBackground({ flags: {} }),
        /mist_bridge_broken/
    );
});

test("Restored bridge background", () => {
    assert.match(
        bridgeBackground({
            flags: { mistBridgeRestored: true }
        }),
        /mist_bridge_restored/
    );
});

test("Bridge crossing requires restoration", () => {
    const crossing = scenes.mist_bridge.hotspots.find(
        h => h.id === "cross_mist_bridge"
    );

    assert.equal(
        crossing.conditions.flags.mistBridgeRestored,
        true
    );
});

test("Greenhouse exterior connection", () => {
    assert.ok(
        scenes.mist_greenhouse.hotspots.some(
            h => h.target === "greenhouse_interior"
        )
    );
});

test("Greenhouse background states", () => {
    for (const interior of [true, false]) {
        const before = greenhouseBackground(
            { flags: {} },
            interior
        );

        const after = greenhouseBackground(
            { flags: { greenhouseBloomed: true } },
            interior
        );

        assert.notEqual(before, after);
        assert.ok(fs.existsSync(before));
        assert.ok(fs.existsSync(after));
    }
});

test("Golden seed registered", () => {
    assert.ok(items.golden_seed);
    assert.ok(fs.existsSync(items.golden_seed.image));
});

test("Seed collection requires bloom", () => {
    const seed = scenes.greenhouse_interior.hotspots.find(
        h => h.id === "collect_golden_seed"
    );

    assert.equal(seed.type, "collect");
    assert.equal(seed.item, "golden_seed");
    assert.equal(seed.conditions.flags.greenhouseBloomed, true);
    assert.equal(
        seed.conditions.flags.collected_collect_golden_seed,
        false
    );
});

test("All movement targets exist", () => {
    for (const id of [
        "mist_bridge",
        "mist_greenhouse",
        "greenhouse_interior"
    ]) {
        for (const h of scenes[id].hotspots) {
            if (h.type === "move") {
                assert.ok(scenes[h.target], h.target);
            }
        }
    }
});

test("Return paths exist", () => {
    const pairs = [
        ["mist_bridge", "forest_03"],
        ["mist_greenhouse", "mist_bridge"],
        ["greenhouse_interior", "mist_greenhouse"]
    ];

    for (const [from, to] of pairs) {
        assert.ok(
            scenes[from].hotspots.some(
                h => h.type === "move" && h.target === to
            )
        );
    }
});

test("Registration is idempotent", () => {
    const count = scenes.forest_03.hotspots.length;

    registerValley(scenes);

    assert.equal(
        scenes.forest_03.hotspots.length,
        count
    );
});

console.log(`VALLEY TESTS: ${passed}/13 PASS`);
console.log("Scenes:", Object.keys(scenes).length);
console.log("Items:", Object.keys(items).length);