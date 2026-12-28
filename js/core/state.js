
export function createInitialState() {
    return {
        version: 1,

        currentScene: "beach_01",

        environment: {
            timeOfDay: "day",
            tide: "high"
        },

        inventory: [],

        selectedItem: null,

        visitedScenes: ["beach_01"],

        unlockedRegions: ["beach"],

        solvedPuzzles: [],

        discoveredClues: [],

        acquiredRelics: [],

        flags: {},

        settings: {
            language: "ko",
            musicVolume: 0.6,
            ambienceVolume: 0.8,
            effectsVolume: 0.8
        }
    };
}

export let gameState = createInitialState();

export function resetGameState() {
    gameState = createInitialState();

    return gameState;
}
