import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import {
    createInitialState,
    resetGameState,
    gameState
} from "../js/core/state.js";

import { scenes } from "../js/data/scenes.js";

import {
    bridgeStatus,
    restoreMistBridge,
    handleMistBridge,
    getMistBridgeHint
} from "../js/systems/mist-bridge.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import {
    getHint
} from "../js/systems/hints.js";

let passed = 0;

function test(name, fn) {
    fn();
    passed++;
    console.log("PASS:", name);
}

function state(time = "night", tide = "low") {
    const s = createInitialState();

    s.currentScene = "mist_bridge";
    s.environment.timeOfDay = time;
    s.environment.tide = tide;

    return s;
}

test("Only one valid environment", () => {
    let solutions = 0;

    for (const time of ["day", "night"]) {
        for (const tide of ["high", "low"]) {
            const s = state(time, tide);

            const success = restoreMistBridge(s);

            assert.equal(
                success,
                time === "night" && tide === "low"
            );

            if (success) solutions++;
        }
    }

    assert.equal(solutions, 1);
});

test("Wrong scene rejected", () => {
    const s = state();
    s.currentScene = "beach_01";

    assert.equal(restoreMistBridge(s), false);
    assert.equal(s.flags.mistBridgeRestored, undefined);
});

test("Failed attempt does not solve puzzle", () => {
    const s = state("day", "high");
    const before = JSON.stringify(s);

    assert.equal(restoreMistBridge(s), false);
    assert.equal(JSON.stringify(s), before);
});

test("Successful restoration", () => {
    const s = state();

    assert.equal(restoreMistBridge(s), true);
    assert.equal(s.flags.mistBridgeRestored, true);

    assert.ok(
        s.solvedPuzzles.includes("mist_bridge_restore")
    );
});

test("Duplicate restoration rejected", () => {
    const s = state();

    restoreMistBridge(s);

    assert.equal(restoreMistBridge(s), false);

    assert.equal(
        s.solvedPuzzles.filter(
            id => id === "mist_bridge_restore"
        ).length,
        1
    );
});

test("Environment change preserves bridge", () => {
    const s = state();

    restoreMistBridge(s);

    s.environment.timeOfDay = "day";
    s.environment.tide = "high";

    assert.equal(bridgeStatus(s), "restored");
    assert.equal(s.flags.mistBridgeRestored, true);
});

test("Inscription discovered through interaction", () => {
    const s = state("day", "high");

    let message = "";

    const engine = {
        showMessage(text) {
            message = text;
        },

        render() {
            throw Error("Unexpected render");
        }
    };

    handleMistBridge(engine, s);

    assert.equal(s.flags.mistBridgeInscriptionRead, true);
    assert.ok(message.length > 0);
    assert.ok(!s.flags.mistBridgeRestored);
});

test("Successful interaction renders scene", () => {
    const s = state();
    let renders = 0;

    handleMistBridge({
        render() {
            renders++;
        },
        showMessage() {}
    }, s);

    assert.equal(renders, 1);
    assert.equal(s.flags.mistBridgeRestored, true);
});

test("Crossing visibility changes", () => {
    resetGameState();

    gameState.currentScene = "mist_bridge";
    gameState.environment.timeOfDay = "night";
    gameState.environment.tide = "low";

    const scene = scenes.mist_bridge;

    const crossing = scene.hotspots.find(
        h => h.id === "cross_mist_bridge"
    );

    const mechanism = scene.hotspots.find(
        h => h.id === "mist_bridge_mechanism"
    );

    assert.equal(isHotspotVisible(crossing), false);
    assert.equal(isHotspotVisible(mechanism), true);

    restoreMistBridge(gameState);

    assert.equal(isHotspotVisible(crossing), true);
    assert.equal(isHotspotVisible(mechanism), false);

    assert.match(scene.background, /mist_bridge_restored/);
});

test("Serialized state retains restoration", () => {
    const s = state();

    restoreMistBridge(s);

    const restored = JSON.parse(JSON.stringify(s));

    assert.equal(restored.flags.mistBridgeRestored, true);

    assert.ok(
        restored.solvedPuzzles.includes("mist_bridge_restore")
    );
});

test("Hints adapt to progression", () => {
    const s = state("day", "high");

    assert.equal(
        getMistBridgeHint(s).id,
        "exp-bridge-inscription"
    );

    s.flags.mistBridgeInscriptionRead = true;

    assert.equal(
        getMistBridgeHint(s).id,
        "exp-bridge-moon"
    );

    s.environment.timeOfDay = "night";

    assert.equal(
        getMistBridgeHint(s).id,
        "exp-bridge-tide"
    );

    s.environment.tide = "low";

    assert.equal(
        getMistBridgeHint(s).id,
        "exp-bridge-ready"
    );

    restoreMistBridge(s);

    assert.equal(getMistBridgeHint(s), null);
});

test("Main hint system integration", () => {
    const s = state("day", "high");

    const hint = getHint(s);

    assert.equal(hint.id, "exp-bridge-inscription");
    assert.equal(hint.steps.length, 3);
});

test("Hints do not mutate state", () => {
    const s = state();
    const before = JSON.stringify(s);

    getMistBridgeHint(s);

    assert.equal(JSON.stringify(s), before);
});

test("Engine handler registered", () => {
    const source = fs.readFileSync(
        "js/core/engine.js",
        "utf8"
    );

    assert.ok(source.includes("handleMistBridge"));
    assert.ok(source.includes("mist_bridge_mechanism"));
});

resetGameState();

console.log(`BRIDGE TESTS: ${passed}/14 PASS`);