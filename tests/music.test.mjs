import assert from "node:assert/strict";
import fs from "node:fs";

import "../js/data/final-content.js";

import { scenes } from "../js/data/scenes.js";

import {
    IslandMusic,
    musicProfiles,
    midiToFrequency,
    getMusicProfile
} from "../js/systems/music.js";

import {
    IslandAudio
} from "../js/systems/audio.js";

import {
    normalizeAudioSettings,
    loadAudioSettings
} from "../js/ui/audio-settings.js";

assert.equal(midiToFrequency(69),440);
assert.equal(midiToFrequency(81),880);
assert.equal(midiToFrequency(57),220);

console.log("[PASS] Musical frequency calculation");

assert.equal(
    Object.keys(musicProfiles).length,
    9
);

for (const profile of Object.values(musicProfiles)) {
    assert.ok(profile.interval>=8);
    assert.ok(profile.chords.length>=2);

    for (const chord of profile.chords) {
        assert.equal(chord.length,4);

        assert.ok(
            chord.every(
                n=>Number.isFinite(n) && n>0
            )
        );
    }
}

console.log("[PASS] Nine regional music profiles");

for (const scene of Object.values(scenes)) {
    const day = getMusicProfile(
        scene,{timeOfDay:"day"}
    );

    const night = getMusicProfile(
        scene,{timeOfDay:"night"}
    );

    assert.ok(musicProfiles[day.id]);
    assert.equal(day.id,night.id);
    assert.notEqual(day.key,night.key);

    assert.equal(
        day.chords[0][0]-night.chords[0][0],
        12
    );

    assert.ok(
        night.brightness<day.brightness
    );
}

console.log("[PASS] All scene music coverage");
console.log("[PASS] Day and night variations");

const audio = new IslandAudio();
const music = new IslandMusic(audio);

assert.equal(
    music.setScene("beach_01"),
    false
);

assert.equal(
    music.profile.id,
    "coast"
);

assert.equal(music.timer,null);

music.setScene("cave_02");

assert.equal(
    music.profile.id,
    "cave"
);

music.stop();

assert.equal(music.timer,null);
assert.equal(music.voices.size,0);

console.log("[PASS] Deferred music initialization");
console.log("[PASS] Music transition");
console.log("[PASS] Music cleanup");

assert.deepEqual(
    normalizeAudioSettings(),
    {
        musicVolume:0.6,
        ambienceVolume:0.8,
        effectsVolume:0.8,
        muted:false
    }
);

assert.deepEqual(
    normalizeAudioSettings({
        musicVolume:2,
        ambienceVolume:-1,
        effectsVolume:0.4,
        muted:true
    }),
    {
        musicVolume:1,
        ambienceVolume:0,
        effectsVolume:0.4,
        muted:true
    }
);

assert.deepEqual(
    loadAudioSettings(),
    normalizeAudioSettings()
);

console.log("[PASS] Volume defaults");
console.log("[PASS] Volume validation");
console.log("[PASS] Mute settings");
console.log("[PASS] Safe storage fallback");

const main = fs.readFileSync(
    "js/main.js","utf8"
);

const integration = fs.readFileSync(
    "js/systems/audio-integration.js","utf8"
);

assert.ok(
    main.includes("installAudioSettings();")
);

assert.ok(
    integration.includes("this.music.setScene(")
);

assert.ok(
    integration.includes("this.music.start()")
);

assert.ok(
    integration.includes("this.music.stop()")
);

console.log("[PASS] Settings UI integration");
console.log("[PASS] Music lifecycle integration");

console.log("Scenes:",Object.keys(scenes).length);
console.log("Music profiles:",Object.keys(musicProfiles).length);
console.log("ALL TESTS PASSED");