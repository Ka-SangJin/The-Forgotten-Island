import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";
import { createInitialState } from "../js/core/state.js";

import {
    AUDIO_STORAGE_KEY,
    normalizePreferences,
    readPreferences,
    writePreferences,
    resolvePreferences,
    syncPreferences
} from "../js/systems/audio-preferences.js";

import {
    AudioIntegration
} from "../js/systems/audio-integration.js";

import {
    getSoundProfile,
    soundProfiles
} from "../js/systems/audio.js";

import {
    getMusicProfile,
    musicProfiles
} from "../js/systems/music.js";

const memory = new Map();

const storage = {
    getItem(key) {
        return memory.get(key) ?? null;
    },
    setItem(key,value) {
        memory.set(key,value);
    }
};

assert.equal(readPreferences(storage),null);

assert.deepEqual(
    normalizePreferences(null),
    normalizePreferences()
);

console.log("[PASS] Safe preference defaults");

const preferences = {
    musicVolume:0.35,
    ambienceVolume:0.65,
    effectsVolume:0.25,
    muted:true
};

writePreferences(preferences,storage);

assert.deepEqual(
    readPreferences(storage),
    preferences
);

console.log("[PASS] Persistent audio preferences");

const state = createInitialState();

assert.deepEqual(
    resolvePreferences(state,storage),
    preferences
);

const audio = {
    settings:null,
    muted:false,
    setSettings(value) {
        this.settings = {...value};
    },
    setMuted(value) {
        this.muted = value;
    }
};

syncPreferences(audio,state,storage);

assert.equal(state.settings.musicVolume,0.35);
assert.equal(state.settings.ambienceVolume,0.65);
assert.equal(state.settings.effectsVolume,0.25);
assert.equal(audio.muted,true);

console.log("[PASS] Game settings synchronization");

const fresh = createInitialState();

syncPreferences(audio,fresh,storage);

assert.equal(fresh.settings.musicVolume,0.35);
assert.equal(fresh.settings.effectsVolume,0.25);
assert.equal(audio.muted,true);

console.log("[PASS] New game volume preservation");

const loaded = JSON.parse(JSON.stringify(state));

loaded.settings.musicVolume = 1;

syncPreferences(audio,loaded,storage);

assert.equal(loaded.settings.musicVolume,0.35);

console.log("[PASS] Continue game volume preservation");

memory.set(AUDIO_STORAGE_KEY,"invalid-json");

assert.equal(readPreferences(storage),null);

memory.set(AUDIO_STORAGE_KEY,"null");

assert.equal(readPreferences(storage),null);

memory.set(AUDIO_STORAGE_KEY,"[]");

assert.equal(readPreferences(storage),null);

console.log("[PASS] Corrupted storage recovery");

const unavailable = {
    getItem() {
        throw Error("Unavailable");
    },
    setItem() {
        throw Error("Unavailable");
    }
};

assert.equal(
    readPreferences(unavailable),
    null
);

assert.deepEqual(
    writePreferences(preferences,unavailable),
    preferences
);

console.log("[PASS] Unavailable storage recovery");

let unlockCalls = 0;

const mock = {
    context:null,
    setSettings() {},
    setMuted() {},
    setScene() {},
    play() {},
    stop() {},
    async unlock() {
        unlockCalls++;
        return true;
    }
};

const integration = new AudioIntegration(mock);

const first = integration.unlock();
const second = integration.unlock();

assert.equal(await second,false);
assert.equal(await first,true);
assert.equal(unlockCalls,1);

mock.context = {
    state:"running"
};

assert.equal(
    await integration.unlock(),
    true
);

assert.equal(unlockCalls,1);

console.log("[PASS] Duplicate unlock prevention");

integration.reset();

assert.equal(integration.previous,null);
assert.equal(integration.music.timer,null);

console.log("[PASS] Audio lifecycle cleanup");

let combinations = 0;

for (const scene of Object.values(scenes)) {
    for (const timeOfDay of ["day","night"]) {
        for (const tide of ["high","low"]) {

            const environment = {
                timeOfDay,tide
            };

            assert.ok(
                soundProfiles[getSoundProfile(scene)]
            );

            const music = getMusicProfile(
                scene,environment
            );

            assert.ok(musicProfiles[music.id]);

            combinations++;
        }
    }
}

console.log("[PASS] All scene environment combinations");

const source = fs.readFileSync(
    "js/systems/audio-integration.js",
    "utf8"
);

assert.ok(
    source.includes("syncPreferences(this.audio,state)")
);

assert.ok(
    source.includes("document.hidden")
);

assert.ok(
    source.includes("ctx.suspend()")
);

assert.ok(
    source.includes("this.music.stop()")
);

console.log("[PASS] Background audio lifecycle hooks");

for (const file of [
    "js/systems/audio.js",
    "js/systems/music.js",
    "js/systems/audio-integration.js",
    "js/systems/audio-preferences.js",
    "js/ui/audio-settings.js"
]) {
    const text = fs.readFileSync(file,"utf8");

    assert.ok(
        !/\bfetch\s*\(/.test(text),
        file
    );

    assert.ok(
        !/https?:\/\//.test(text),
        file
    );
}

console.log("[PASS] No external audio dependencies");

console.log("\n=== AUDIO SUMMARY ===");
console.log("Scenes:",Object.keys(scenes).length);
console.log("Ambience profiles:",Object.keys(soundProfiles).length);
console.log("Music profiles:",Object.keys(musicProfiles).length);
console.log("Environment combinations:",combinations);
console.log("ALL TESTS PASSED");