import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import {
    createInitialState,
    resetGameState,
    gameState
} from "../js/core/state.js";

import { scenes } from "../js/data/scenes.js";
import { clues } from "../js/data/clues.js";
import { items } from "../js/data/items.js";

import {
    validValves,
    getValves,
    waterLevels,
    irrigationAligned,
    turnValve,
    resetValves,
    bloomGreenhouse,
    getGreenhouseHint
} from "../js/systems/greenhouse.js";

import {
    isHotspotVisible
} from "../js/systems/conditions.js";

import { getHint } from "../js/systems/hints.js";

let passed = 0;

function test(name, fn) {
    fn();
    passed++;
    console.log("PASS:", name);
}

function state() {
    const s = createInitialState();

    s.currentScene = "greenhouse_interior";
    s.flags.mistBridgeRestored = true;

    return s;
}

test("Initial valves", () => {
    assert.deepEqual(getValves(state()), [0,0,0]);
});

test("Invalid valve configurations rejected", () => {
    for (const v of [
        null, [], [0,1], [0,1,4],
        [0,-1,2], [0,1,1.5],
        ["0",1,2], Array(3)
    ]) {
        assert.equal(validValves(v), false);
    }
});

test("All 64 configurations have one solution", () => {
    const solutions = [];

    for (let a=0; a<4; a++) {
        for (let b=0; b<4; b++) {
            for (let c=0; c<4; c++) {
                if (irrigationAligned([a,b,c])) {
                    solutions.push([a,b,c]);
                }
            }
        }
    }

    assert.deepEqual(solutions, [[0,1,2]]);
});

test("Correct water levels", () => {
    assert.deepEqual(waterLevels([0,1,2]), [1,3,2]);
});

test("Valve changes connected water channels", () => {
    assert.deepEqual(waterLevels([0,1,0]), [1,1,0]);
    assert.deepEqual(waterLevels([0,0,1]), [0,1,1]);
});

test("Valve rotation wraps around", () => {
    const s = state();

    for (let i=0; i<4; i++) {
        assert.equal(turnValve(s,0), true);
    }

    assert.deepEqual(getValves(s), [0,0,0]);
});

test("Invalid valve index rejected", () => {
    const s = state();
    const before = JSON.stringify(s);

    assert.equal(turnValve(s,-1), false);
    assert.equal(turnValve(s,3), false);
    assert.equal(turnValve(s,0.5), false);

    assert.equal(JSON.stringify(s), before);
});

test("Wrong scene rejected", () => {
    const s = state();

    s.currentScene = "forest_03";

    assert.equal(turnValve(s,0), false);
    assert.equal(bloomGreenhouse(s), false);
});

test("Bridge prerequisite enforced", () => {
    const s = state();

    s.flags.mistBridgeRestored = false;
    s.flags.greenhouseValves = [0,1,2];

    assert.equal(turnValve(s,0), false);
    assert.equal(bloomGreenhouse(s), false);
});

test("Reset restores initial configuration", () => {
    const s = state();

    turnValve(s,1);
    turnValve(s,2);

    assert.equal(resetValves(s), true);
    assert.deepEqual(getValves(s), [0,0,0]);
});

test("Incorrect configuration cannot bloom", () => {
    const s = state();

    assert.equal(bloomGreenhouse(s), false);
    assert.ok(!s.flags.greenhouseBloomed);
});

test("Reachable solution blooms greenhouse", () => {
    const s = state();

    turnValve(s,1);
    turnValve(s,2);
    turnValve(s,2);

    assert.equal(bloomGreenhouse(s), true);
    assert.equal(s.flags.greenhouseBloomed, true);
    assert.ok(s.solvedPuzzles.includes("greenhouse_irrigation"));
});

test("Solved puzzle cannot be repeated", () => {
    const s = state();

    s.flags.greenhouseValves = [0,1,2];

    bloomGreenhouse(s);

    assert.equal(bloomGreenhouse(s), false);
    assert.equal(turnValve(s,0), false);
    assert.equal(resetValves(s), false);

    assert.equal(
        s.solvedPuzzles.filter(
            id => id === "greenhouse_irrigation"
        ).length,
        1
    );
});

test("Progress survives serialization", () => {
    const s = state();

    turnValve(s,1);
    turnValve(s,2);

    const restored = JSON.parse(JSON.stringify(s));

    assert.deepEqual(getValves(restored), [0,1,1]);

    turnValve(restored,2);

    assert.equal(bloomGreenhouse(restored), true);
});

test("Gardener record registered", () => {
    const clue = clues.greenhouse_gardener_record;

    assert.ok(clue);
    assert.equal(clue.region, "forest");
    assert.ok(clue.content.length > 30);
});

test("Seed becomes visible after bloom", () => {
    resetGameState();

    gameState.currentScene = "greenhouse_interior";
    gameState.flags.mistBridgeRestored = true;

    const scene = scenes.greenhouse_interior;

    const seed = scene.hotspots.find(
        h => h.id === "collect_golden_seed"
    );

    const irrigation = scene.hotspots.find(
        h => h.id === "greenhouse_irrigation"
    );

    assert.equal(isHotspotVisible(seed), false);
    assert.equal(isHotspotVisible(irrigation), true);

    gameState.flags.greenhouseValves = [0,1,2];

    bloomGreenhouse(gameState);

    assert.equal(isHotspotVisible(seed), true);
    assert.equal(isHotspotVisible(irrigation), false);

    assert.match(scene.background, /greenhouse_bloomed/);

    gameState.flags.collected_collect_golden_seed = true;

    assert.equal(isHotspotVisible(seed), false);
});

test("Seed image exists", () => {
    assert.ok(fs.existsSync(items.golden_seed.image));
});

test("Irrigation image exists", () => {
    assert.ok(fs.existsSync(
        "./assets/backgrounds/greenhouse/greenhouse_irrigation_detail.webp"
    ));
});

test("Hints follow puzzle progression", () => {
    const s = state();

    assert.equal(
        getGreenhouseHint(s).id,
        "exp-greenhouse-record"
    );

    s.discoveredClues.push("greenhouse_gardener_record");

    assert.equal(
        getGreenhouseHint(s).id,
        "exp-greenhouse-valves"
    );

    s.flags.greenhouseValves = [0,1,2];

    assert.equal(
        getGreenhouseHint(s).id,
        "exp-greenhouse-ready"
    );

    bloomGreenhouse(s);

    assert.equal(
        getGreenhouseHint(s).id,
        "exp-greenhouse-seed"
    );

    s.flags.collected_collect_golden_seed = true;

    assert.equal(getGreenhouseHint(s), null);
});

test("Main hint integration", () => {
    const s = state();

    assert.equal(
        getHint(s).id,
        "exp-greenhouse-record"
    );
});

test("Hints do not mutate state", () => {
    const s = state();
    const before = JSON.stringify(s);

    getGreenhouseHint(s);

    assert.equal(JSON.stringify(s), before);
});

test("Engine integration registered", () => {
    const engine = fs.readFileSync(
        "js/core/engine.js", "utf8"
    );

    assert.ok(engine.includes("openGreenhouse(this)"));
    assert.ok(engine.includes('this.readClue("greenhouse_gardener_record")'));
});

resetGameState();

console.log(`GREENHOUSE TESTS: ${passed}/22 PASS`);