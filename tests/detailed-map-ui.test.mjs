import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    createInitialState
} from "../js/core/state.js";

import {
    getDetailedMapView,
    renderDetailedMap
} from "../js/ui/detailed-map.js";

import {
    buildMap
} from "../js/systems/island-map.js";

const ids = Object.keys(scenes);

const state = createInitialState();

let view = getDetailedMapView(state);

assert.equal(view.count,1);
assert.equal(view.total,54);
assert.equal(view.totalRegions,14);
assert.equal(view.discoveredRegions,1);
assert.equal(view.groups.length,9);
assert.equal(view.expansions.length,5);

console.log("[PASS] Initial detailed map");

assert.ok(
    view.expansions.every(g=>
        !g.discovered &&
        g.title==="미탐험 지역" &&
        g.total===null &&
        g.places.length===0
    )
);

console.log("[PASS] Hidden region spoiler prevention");

state.currentScene = "mist_bridge";

state.visitedScenes.push("mist_bridge");

view = getDetailedMapView(state);

assert.equal(view.count,2);

assert.equal(
    view.discoveredRegions,2
);

assert.equal(
    view.expansions.find(g=>g.current).id,
    "mist-valley"
);

assert.equal(
    view.expansions.find(g=>g.current).count,
    1
);

assert.equal(
    view.expansions.find(g=>g.current).percentage,
    20
);

console.log("[PASS] Expansion discovery");
console.log("[PASS] Regional progress");

assert.equal(
    buildMap(state).groups.find(g=>g.current).id,
    "forest"
);

console.log("[PASS] Legacy map compatibility");

state.visitedScenes = [...ids,...ids];

for (const id of ids) {
    state.currentScene = id;

    view = getDetailedMapView(state);

    const groups = [
        ...view.groups,...view.expansions
    ];

    const current = groups.filter(
        g=>g.current
    );

    assert.equal(current.length,1);

    assert.equal(
        current[0].places.filter(
            p=>p.current
        ).length,
        1
    );

    assert.ok(
        current[0].places.some(
            p=>p.id===id && p.current
        )
    );

    const places = groups.flatMap(
        g=>g.places
    );

    assert.equal(places.length,54);

    assert.equal(
        new Set(places.map(p=>p.id)).size,
        54
    );

    assert.equal(view.count,54);
    assert.equal(view.percentage,100);
    assert.equal(view.discoveredRegions,14);
}

console.log("[PASS] All 54 current locations");
console.log("[PASS] No duplicate locations");
console.log("[PASS] Complete exploration");

class MockElement {
    constructor(tag) {
        this.tagName = tag;
        this.children = [];
        this.style = {};
        this.dataset = {};
        this.attributes = {};
        this.textContent = "";
        this.className = "";
        this.open = false;
    }

    append(...children) {
        this.children.push(...children);
    }

    replaceChildren(...children) {
        this.children = children;
    }

    setAttribute(name,value) {
        this.attributes[name] = value;
    }
}

globalThis.document = {
    createElement(tag) {
        return new MockElement(tag);
    }
};

function flatten(node) {
    return [
        node,
        ...node.children.flatMap(flatten)
    ];
}

const container = new MockElement("section");

renderDetailedMap(
    container,
    createInitialState()
);

let nodes = flatten(container);

assert.equal(
    nodes.filter(
        n=>n.className==="detail-map-hidden"
    ).length,
    13
);

assert.equal(
    nodes.filter(
        n=>n.attributes["aria-current"]==="location"
    ).length,
    1
);

assert.equal(
    nodes.filter(
        n=>n.tagName==="details" && n.open
    ).length,
    1
);

console.log("[PASS] Initial map rendering");

renderDetailedMap(container,state);

nodes = flatten(container);

assert.equal(
    nodes.filter(
        n=>n.tagName==="details"
    ).length,
    14
);

assert.equal(
    nodes.filter(
        n=>n.tagName==="li"
    ).length,
    54
);

assert.equal(
    nodes.filter(
        n=>n.attributes["aria-current"]==="location"
    ).length,
    1
);

assert.equal(
    nodes.filter(
        n=>n.tagName==="details" && n.open
    ).length,
    1
);

console.log("[PASS] Full map rendering");
console.log("[PASS] Current location highlighting");
console.log("[PASS] Collapsible regions");

renderDetailedMap(
    container,
    createInitialState()
);

nodes = flatten(container);

assert.equal(
    nodes.filter(n=>n.tagName==="li").length,
    1
);

delete globalThis.document;

console.log("[PASS] New game map reset");

const ui = fs.readFileSync(
    "js/ui/island-map-ui.js","utf8"
);

const css = fs.readFileSync(
    "css/release.css","utf8"
);

assert.ok(
    ui.includes(
        "renderDetailedMap(detailed,gameState)"
    )
);

assert.ok(ui.includes("buildMap(gameState)"));
assert.ok(ui.includes('=== "m"'));
assert.ok(css.includes("detail-map-grid"));
assert.ok(css.includes("detail-map-region.is-current"));
assert.ok(css.includes("max-width:600px"));

console.log("[PASS] Existing map integration");
console.log("[PASS] Keyboard shortcut preserved");
console.log("[PASS] Responsive stylesheet");

console.log("ALL TESTS PASSED");