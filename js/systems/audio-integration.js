import { syncPreferences } from "./audio-preferences.js";

import { IslandMusic } from "./music.js";

import { islandAudio } from "./audio.js";
import { scenes } from "../data/scenes.js";

export function audioSnapshot(state) {
    return {
        scene:state.currentScene,
        timeOfDay:state.environment?.timeOfDay,
        tide:state.environment?.tide,
        inventory:[...new Set(state.inventory ?? [])],
        clues:[...new Set(state.discoveredClues ?? [])],
        puzzles:[...new Set(state.solvedPuzzles ?? [])],
        ending:state.flags?.lastCompletedEnding ?? null,
        crafted:Object.keys(state.flags ?? {})
            .filter(key=>
                key.startsWith("crafted_") &&
                state.flags[key]===true
            )
    };
}

function added(before,after) {
    return after.some(id=>!before.includes(id));
}

export function detectAudioEvents(before,after) {
    if (!before || !after) return [];

    const events = [];

    if (before.scene!==after.scene) {
        events.push("move");
    }

    if (
        before.timeOfDay!==after.timeOfDay ||
        before.tide!==after.tide
    ) {
        events.push("environment");
    }

    if (
        after.ending &&
        before.ending!==after.ending
    ) {
        events.push("ending");
    }

    if (added(before.puzzles,after.puzzles)) {
        events.push("solve");
    }

    if (added(before.crafted,after.crafted)) {
        events.push("combine");
    } else if (
        added(before.inventory,after.inventory)
    ) {
        events.push("collect");
    }

    if (added(before.clues,after.clues)) {
        events.push("clue");
    }

    return events;
}

export function selectAudioEvent(events) {
    const priority = [
        "ending",
        "solve",
        "combine",
        "collect",
        "clue",
        "environment",
        "move"
    ];

    return priority.find(
        event=>events.includes(event)
    ) ?? null;
}

export function isStateReset(before,after) {
    if (!before || !after) return false;

    return (
        after.scene==="beach_01" &&
        after.inventory.length===0 &&
        after.clues.length===0 &&
        after.puzzles.length===0 &&
        (
            before.inventory.length>0 ||
            before.clues.length>0 ||
            before.puzzles.length>0
        )
    );
}

export class AudioIntegration {
    constructor(audio=islandAudio) {
        this.audio = audio;
        this.music = new IslandMusic(audio);
        this.previous = null;
        this.initialized = false;
        this.unlocking = false;
    }

    sync(state) {
        const next = audioSnapshot(state);

        const reset = isStateReset(
            this.previous,next
        );

        const events = reset
            ? []
            : detectAudioEvents(
                this.previous,next
            );

        this.previous = next;

        syncPreferences(this.audio,state);

        this.audio.setScene(
            scenes[state.currentScene] ??
                state.currentScene,
            state.environment ?? {}
        );

        this.music.setScene(
            scenes[state.currentScene] ??
                state.currentScene,
            state.environment ?? {}
        );

        const event = selectAudioEvent(events);

        if (event) {
            this.audio.play(event);
        }

        return events;
    }

    reset() {
        this.previous = null;
        this.music.stop();
        this.music.profile = null;
        this.audio.stop();
    }

    async unlock() {
        if (this.unlocking) return false;

        if (
            typeof document!=="undefined" &&
            document.hidden
        ) return false;

        if (this.audio.context?.state==="running") {
            this.music.start();
            return true;
        }

        this.unlocking = true;

        try {
            const ready = await this.audio.unlock();

            if (ready) this.music.start();

            return ready;
        } finally {
            this.unlocking = false;
        }
    }

    install() {
        if (
            this.initialized ||
            typeof document==="undefined"
        ) return false;

        this.initialized = true;

        const unlock = () => {
            if (!document.hidden) {
                void this.unlock();
            }
        };

        document.addEventListener(
            "pointerdown",unlock,
            {capture:true,passive:true}
        );

        document.addEventListener(
            "keydown",unlock,
            {capture:true}
        );

        document.addEventListener(
            "visibilitychange",
            ()=>{
                const ctx = this.audio.context;

                if (!ctx) return;

                if (
                    document.hidden &&
                    ctx.state==="running"
                ) {
                    this.music.stop();
                    void ctx.suspend().catch(()=>{});
                } else if (
                    !document.hidden &&
                    ctx.state==="suspended"
                ) {
                    void this.unlock();
                }
            }
        );

        return true;
    }
}

export const audioIntegration =
    new AudioIntegration();

export function syncGameAudio(state) {
    try {
        return audioIntegration.sync(state);
    } catch {
        return [];
    }
}

export function installGameAudio() {
    return audioIntegration.install();
}