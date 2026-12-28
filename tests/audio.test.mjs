import assert from "node:assert/strict";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    IslandAudio,
    clampVolume,
    getSoundProfile,
    soundProfiles,
    soundEffects
} from "../js/systems/audio.js";

assert.equal(clampVolume(-1),0);
assert.equal(clampVolume(2),1);
assert.equal(clampVolume(0.4),0.4);
assert.equal(clampVolume(NaN),0.5);
assert.equal(clampVolume(null),0.5);
assert.equal(clampVolume("0.5"),0.5);

console.log("[PASS] Volume validation");

const audio = new IslandAudio();

assert.equal(audio.context,null);

assert.equal(audio.play("collect"),false);
assert.equal(audio.play("invalid"),false);

assert.equal(
    audio.setScene("beach_01"),
    false
);

assert.equal(
    audio.pendingScene,
    "beach_01"
);

console.log("[PASS] Safe initialization");
console.log("[PASS] Deferred audio activation");

audio.setSettings({
    musicVolume:2,
    ambienceVolume:-1,
    effectsVolume:0.3
});

assert.deepEqual(audio.settings,{
    musicVolume:1,
    ambienceVolume:0,
    effectsVolume:0.3
});

audio.setSettings({
    effectsVolume:NaN
});

assert.equal(
    audio.settings.effectsVolume,
    0.3
);

audio.setMuted(true);
assert.equal(audio.muted,true);

audio.setMuted(false);
assert.equal(audio.muted,false);

console.log("[PASS] Settings integration");
console.log("[PASS] Mute control");

for (const [id,expected] of [
    ["beach_01","coast"],
    ["pier_01","coast"],
    ["boat_07","coast"],
    ["forest_03","forest"],
    ["mist_bridge","forest"],
    ["greenhouse_interior","forest"],
    ["lighthouse_03","lighthouse"],
    ["cave_02","cave"],
    ["garden_02","garden"],
    ["memory_hall","temple"],
    ["bell_room","temple"],
    ["rain_garden","waterway"],
    ["forgotten_floodgate","waterway"],
    ["moon_clock","starlight"],
    ["last_shore","starlight"]
]) {
    assert.equal(
        getSoundProfile(id),
        expected,
        id
    );
}

console.log("[PASS] Regional sound profiles");

for (const scene of Object.values(scenes)) {
    assert.ok(
        soundProfiles[getSoundProfile(scene)],
        scene.id
    );
}

console.log("[PASS] All scene audio coverage");

for (const p of Object.values(soundProfiles)) {
    assert.ok(p.frequency>0);
    assert.ok(p.speed>0);
    assert.ok(p.level>p.depth);
}

for (const notes of Object.values(soundEffects)) {
    assert.ok(notes.length>0);

    assert.ok(
        notes.every(
            n=>Number.isFinite(n) && n>0
        )
    );
}

console.log("[PASS] Audio parameter validation");

audio.stop();

assert.equal(audio.pendingScene,null);

console.log("[PASS] Audio cleanup");

console.log("Scenes:",Object.keys(scenes).length);
console.log("Sound profiles:",Object.keys(soundProfiles).length);
console.log("Sound effects:",Object.keys(soundEffects).length);
console.log("ALL TESTS PASSED");