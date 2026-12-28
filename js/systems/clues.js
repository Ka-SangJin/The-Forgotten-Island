import { gameState } from "../core/state.js";

import { clues } from "../data/clues.js";

export function getClue(clueId) {
    return clues[clueId] ?? null;
}

export function hasClue(clueId) {
    return gameState.discoveredClues.includes(
        clueId
    );
}

export function discoverClue(clueId) {
    const clue = getClue(clueId);

    if (!clue) {
        return false;
    }

    if (hasClue(clueId)) {
        return false;
    }

    gameState.discoveredClues.push(clueId);

    console.log(
        "Clue discovered:",
        clueId
    );

    return true;
}

export function getDiscoveredClues() {
    return gameState.discoveredClues
        .map(clueId => getClue(clueId))
        .filter(Boolean);
}

export function getClueCount() {
    return getDiscoveredClues().length;
}

export function getCluesByRegion(region) {
    return getDiscoveredClues().filter(
        clue => clue.region === region
    );
}