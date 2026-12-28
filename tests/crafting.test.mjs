import assert from "node:assert/strict";

import "../js/data/final-content.js";

import {
    scenes
} from "../js/data/scenes.js";

import {
    items
} from "../js/data/items.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    craft
} from "../js/systems/crafting.js";

import {
    createStore
} from "../js/systems/save.js";

console.log("================================");
console.log("Item Crafting Integration Test");
console.log("================================");

const a = "star_plate";
const b = "photo_paper";
const result = "star_print";

assert.equal(
    items[result].name,
    "일곱 별의 인화지"
);

console.log("PASS: Result item definition");

assert.ok(
    scenes.observatory.hotspots.some(
        hotspot =>
            hotspot.type === "collect" &&
            hotspot.item === b
    )
);

console.log("PASS: Observatory material");

for (const pair of [
    [a, b],
    [b, a]
]) {
    const state = createInitialState();

    state.inventory = [
        a,
        "pier_key"
    ];

    const before = structuredClone(state);

    for (const other of [
        b,
        a,
        "missing",
        "pier_key"
    ]) {
        assert.equal(
            craft(state, a, other),
            null
        );
    }

    assert.deepEqual(state, before);

    console.log("PASS: Invalid combinations");
    console.log("PASS: Missing materials");
    console.log("PASS: Failed crafting preserves inventory");

    state.inventory.push(b);

    assert.equal(
        craft(state, ...pair),
        result
    );

    console.log("PASS: Combination", pair);

    assert.deepEqual(
        state.inventory,
        [
            a,
            "pier_key",
            result
        ]
    );

    console.log("PASS: Material consumption");
    console.log("PASS: Reusable item retained");
    console.log("PASS: Unrelated items retained");

    assert.equal(
        state.selectedItem,
        result
    );

    console.log("PASS: Result selected");

    const memory = new Map();

    const store = createStore({
        getItem: key =>
            memory.get(key) ?? null,

        setItem: (key, value) =>
            memory.set(key, value)
    });

    store.save(state);

    const restored = store.load();

    assert.ok(
        restored.flags.crafted_print_stars
    );

    assert.deepEqual(
        restored.inventory,
        state.inventory
    );

    console.log("PASS: Save restoration");

    restored.inventory = [a, b];

    assert.equal(
        craft(restored, a, b),
        null
    );

    console.log("PASS: Duplicate crafting prevention");
}

console.log("--------------------------------");
console.log("Recipes: 1");
console.log("Total items:", Object.keys(items).length);
console.log("================================");
console.log("ALL TESTS PASSED");
console.log("================================");
