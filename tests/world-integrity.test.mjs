import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { clues } from "../js/data/clues.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    buildMap,
    buildExtendedMap
} from "../js/systems/island-map.js";

import {
    expansionRegions,
    buildExpansionMap
} from "../js/systems/expansion-map.js";

const ids = Object.keys(scenes);
const graph = new Map();

let hotspots = 0;
let routes = 0;

for (const [id,scene] of Object.entries(scenes)) {
    assert.equal(scene.id,id);
    assert.ok(fs.existsSync(scene.background),id);

    graph.set(id,[]);

    const local = new Set();

    for (const h of scene.hotspots) {
        hotspots++;

        assert.ok(h.id);
        assert.ok(!local.has(h.id),h.id);

        local.add(h.id);

        assert.ok(
            [h.x,h.y,h.width,h.height]
                .every(Number.isFinite)
        );

        assert.ok(h.x>=0 && h.y>=0);
        assert.ok(h.width>0 && h.height>0);
        assert.ok(h.x+h.width<=100.01);
        assert.ok(h.y+h.height<=100.01);

        if (h.type==="move") {
            routes++;

            assert.ok(scenes[h.target],h.id);

            graph.get(id).push(h.target);
        }

        if (h.type==="collect") {
            assert.ok(items[h.item],h.id);
        }

        if (h.type==="clue") {
            assert.ok(clues[h.clue],h.id);
        }
    }
}

function reachable(start) {
    const seen = new Set();
    const queue = [start];

    while (queue.length) {
        const id = queue.shift();

        if (seen.has(id)) continue;

        seen.add(id);

        for (const next of graph.get(id) ?? []) {
            if (!seen.has(next)) queue.push(next);
        }
    }

    return seen;
}

assert.equal(
    reachable("beach_01").size,
    ids.length
);

for (const id of ids) {
    assert.ok(
        reachable(id).has("beach_01"),
        `Missing return route: ${id}`
    );
}

console.log("[PASS] Scene integrity");
console.log("[PASS] Background assets");
console.log("[PASS] Hotspot geometry");
console.log("[PASS] Item and clue references");
console.log("[PASS] All scene routes");
console.log("[PASS] All return routes");

const state = createInitialState();

assert.equal(buildMap(state).groups.length,9);
assert.equal(buildMap(state).count,1);

assert.equal(
    buildMap(state).groups.find(g=>g.current).id,
    "beach"
);

assert.equal(
    buildMap(state).groups.filter(
        g=>g.title==="미탐험"
    ).length,
    8
);

console.log("[PASS] Legacy map compatibility");

const expandedIds = expansionRegions.flatMap(
    g=>g.scenes
);

assert.equal(expandedIds.length,24);

assert.equal(
    new Set(expandedIds).size,
    expandedIds.length
);

for (const id of expandedIds) {
    assert.ok(scenes[id],id);
}

assert.ok(
    buildExpansionMap(state).every(
        g=>g.count===0 &&
            g.title==="미탐험"
    )
);

console.log("[PASS] Expansion spoiler prevention");

state.visitedScenes = [...ids,...ids];

for (const id of ids) {
    state.currentScene = id;

    const legacy = buildMap(state);

    assert.equal(
        legacy.groups.filter(g=>g.current).length,
        1
    );

    assert.equal(
        legacy.groups.find(g=>g.current).id,
        scenes[id].region
    );

    const detailed = buildExtendedMap(state);

    assert.equal(
        detailed.count,
        ids.length,
        `Incorrect discovery count at ${id}`
    );

    assert.equal(detailed.total,ids.length);
    assert.equal(detailed.allGroups.length,14);

    const current = detailed.allGroups.filter(
        g=>g.current
    );

    assert.equal(current.length,1,id);

    assert.ok(
        current[0].places.some(
            p=>p.id===id && p.current
        )
    );

    const places = detailed.allGroups.flatMap(
        g=>g.places
    );

    assert.equal(places.length,ids.length);

    assert.equal(
        new Set(places.map(p=>p.id)).size,
        ids.length
    );

    assert.equal(
        detailed.allGroups.reduce(
            (n,g)=>n+g.total,0
        ),
        ids.length
    );
}

console.log("[PASS] All legacy current regions");
console.log("[PASS] All detailed current regions");
console.log("[PASS] Complete map coverage");
console.log("[PASS] No duplicate map locations");

const detailed = buildExtendedMap(state);

console.log("\n=== DETAILED MAP ===");

for (const group of detailed.allGroups) {
    console.log(
        group.title + ": " +
        group.count + "/" + group.total
    );
}

assert.deepEqual(
    buildExtendedMap(
        JSON.parse(JSON.stringify(state))
    ),
    detailed
);

assert.equal(
    buildExtendedMap(createInitialState()).count,
    1
);

console.log("[PASS] State serialization");
console.log("[PASS] New game reset");

console.log("Scenes:",ids.length);
console.log("Hotspots:",hotspots);
console.log("Routes:",routes);
console.log("Legacy regions: 9");
console.log("Expansion regions: 5");
console.log("Detailed regions: 14");
console.log("ALL TESTS PASSED");