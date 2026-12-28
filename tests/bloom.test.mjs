
import assert from "node:assert/strict";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { items } from "../js/data/items.js";
import { registerBloom } from "../js/data/bloom.js";

import {
    plantSeed,
    takePearl,
    handleLakeSeed
} from "../js/systems/bloom.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Crystal Bloom Integration Test");
console.log("================================");

registerBloom(scenes);

const lake = scenes.cave_02.hotspots;

assert.equal(
    lake.filter(h => h.target === "cave_bloom").length,
    1
);

console.log("PASS: Duplicate prevention");

assert.equal(
    lake.find(
        h => h.id === "inspect_cave_water"
    ).conditions.flags.lakeBloomed,
    false
);

assert.equal(
    lake.find(
        h => h.target === "cave_bloom"
    ).conditions.flags.lakeBloomed,
    true
);

console.log("PASS: Lake lock conditions");

for (const [a,b] of [
    ["cave_02","cave_03"],
    ["cave_02","sunken_02"],
    ["cave_02","cave_01"],
    ["cave_bloom","cave_02"],
    ["cave_bloom","cave_flower"],
    ["cave_flower","cave_bloom"]
]) {
    assert.ok(
        scenes[a].hotspots.some(
            h => h.type === "move" &&
                 h.target === b
        )
    );
}

console.log("PASS: Existing routes preserved");
console.log("PASS: New scene connections");

assert.equal(
    items.crystal_pearl.name,
    "수정 진주"
);

console.log("PASS: Crystal pearl definition");

let valid = 0;

for (const timeOfDay of ["day","night"]) {
    for (const tide of ["high","low"]) {
        const s = createInitialState();

        s.currentScene = "cave_02";

        s.environment = {
            timeOfDay,
            tide
        };

        assert.equal(plantSeed(s),false);

        s.inventory.push("glass_seed");

        assert.equal(plantSeed(s),false);

        s.selectedItem = "glass_seed";

        s.currentScene = "cave_flower";

        assert.equal(takePearl(s),false);
        assert.equal(plantSeed(s),false);

        s.currentScene = "cave_02";

        const ok =
            timeOfDay === "day" &&
            tide === "high";

        const before = JSON.stringify(s);

        assert.equal(plantSeed(s),ok);

        console.log(
            "PASS: Environment",
            timeOfDay,
            tide
        );

        if (!ok) {
            assert.equal(
                JSON.stringify(s),
                before
            );

            continue;
        }

        valid++;

        assert.ok(
            s.inventory.includes("glass_seed")
        );

        assert.equal(s.selectedItem,null);

        s.selectedItem = "glass_seed";

        assert.equal(plantSeed(s),false);
        assert.equal(takePearl(s),false);

        console.log("PASS: Seed retained");
        console.log("PASS: Repeated activation blocked");

        s.currentScene = "cave_flower";

        s.visitedScenes.push(
            "cave_02",
            "cave_bloom",
            "cave_flower"
        );

        s.environment = {
            timeOfDay: "night",
            tide: "low"
        };

        let renders = 0;

        const engine = {
            showMessage() {},
            render() {
                renders++;
            }
        };

        handleLakeSeed(
            engine,s,"take_bloom_pearl"
        );

        handleLakeSeed(
            engine,s,"take_bloom_pearl"
        );

        assert.equal(renders,1);

        assert.equal(
            s.inventory.filter(
                i => i === "crystal_pearl"
            ).length,
            1
        );

        console.log("PASS: Pearl acquisition");
        console.log("PASS: Duplicate reward prevention");

        const db = new Map();

        const store = createStore({
            getItem: k => db.get(k) ?? null,
            setItem: (k,v) => db.set(k,v)
        });

        store.save(s);

        const restored = store.load();

        assert.ok(restored.flags.lakeBloomed);
        assert.ok(restored.flags.pearlTaken);

        assert.ok(
            restored.inventory.includes(
                "crystal_pearl"
            )
        );

        assert.equal(
            restored.currentScene,
            "cave_flower"
        );

        console.log("PASS: Save restoration");
    }
}

assert.equal(valid,1);

assert.ok(
    !createInitialState().flags.lakeBloomed
);

console.log("PASS: Unique environment solution");
console.log("PASS: State reset");

console.log("--------------------------------");
console.log("Scenes:",Object.keys(scenes).length);
console.log("Items:",Object.keys(items).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
