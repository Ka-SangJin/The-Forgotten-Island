import {
    scenes
} from "../data/scenes.js";

import {
    createInitialState
} from "../core/state.js";

const key = "tfi.progress.v1";
const backup = key + ".backup";

const arrays = [
    "inventory",
    "visitedScenes",
    "unlockedRegions",
    "solvedPuzzles",
    "discoveredClues",
    "acquiredRelics"
];

function decode(raw) {
    try {
        const s = JSON.parse(raw);

        if (
            s.version !== createInitialState().version ||

            !Object.hasOwn(scenes, s.currentScene) ||

            !["day", "night"].includes(
                s.environment.timeOfDay
            ) ||

            !["high", "low"].includes(
                s.environment.tide
            ) ||

            !arrays.every(k =>
                Array.isArray(s[k]) &&
                s[k].every(x => typeof x === "string")
            ) ||

            ![s.flags, s.settings].every(x =>
                x &&
                typeof x === "object" &&
                !Array.isArray(x)
            ) ||

            typeof s.settings.language !== "string" ||

            ![
                "musicVolume",
                "ambienceVolume",
                "effectsVolume"
            ].every(k =>
                Number.isFinite(s.settings[k]) &&
                s.settings[k] >= 0 &&
                s.settings[k] <= 1
            )
        ) {
            return null;
        }

        s.selectedItem = null;

        return s;

    } catch {
        return null;
    }
}

export function createStore(db) {
    return {
        exists() {
            return (
                db.getItem(key) !== null ||
                db.getItem(backup) !== null
            );
        },

        load() {
            return (
                decode(db.getItem(key)) ??
                decode(db.getItem(backup))
            );
        },

        save(state) {
            const raw = JSON.stringify({
                ...state,
                selectedItem: null
            });

            if (!decode(raw)) {
                throw Error("Invalid state");
            }

            const old = db.getItem(key);

            if (raw === old) {
                return;
            }

            if (decode(old)) {
                db.setItem(backup, old);
            }

            db.setItem(key, raw);
        },

        finish(id) {
            db.setItem(
                "tfi.ending." + id,
                "1"
            );
        },

        earned(id) {
            return (
                db.getItem("tfi.ending." + id) === "1"
            );
        }
    };
}
