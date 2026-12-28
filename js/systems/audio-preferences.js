import { clampVolume } from "./audio.js";

export const AUDIO_STORAGE_KEY =
    "forgotten-island-audio-v1";

export function normalizePreferences(value={}) {
    value = value ?? {};

    return {
        musicVolume:clampVolume(value.musicVolume,0.6),
        ambienceVolume:clampVolume(value.ambienceVolume,0.8),
        effectsVolume:clampVolume(value.effectsVolume,0.8),
        muted:value.muted===true
    };
}

export function readPreferences(storage) {
    try {
        const target = storage ?? globalThis.localStorage;

        const raw = target?.getItem(AUDIO_STORAGE_KEY);

        if (!raw) return null;

        const parsed = JSON.parse(raw);

        if (
            !parsed ||
            typeof parsed!=="object" ||
            Array.isArray(parsed)
        ) return null;

        return normalizePreferences(parsed);
    } catch {
        return null;
    }
}

export function writePreferences(value,storage) {
    const settings = normalizePreferences(value);

    try {
        const target = storage ?? globalThis.localStorage;

        target?.setItem(
            AUDIO_STORAGE_KEY,
            JSON.stringify(settings)
        );
    } catch {}

    return settings;
}

export function resolvePreferences(state,storage) {
    return readPreferences(storage) ??
        normalizePreferences(state?.settings);
}

export function syncPreferences(audio,state,storage) {
    const settings = resolvePreferences(state,storage);

    if (state?.settings) {
        for (const key of [
            "musicVolume",
            "ambienceVolume",
            "effectsVolume"
        ]) {
            state.settings[key] = settings[key];
        }
    }

    audio.setSettings(settings);
    audio.setMuted?.(settings.muted);

    return settings;
}