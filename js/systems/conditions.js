
import { gameState } from "../core/state.js";

export function checkConditions(conditions) {
    if (!conditions) {
        return true;
    }

    if (conditions.flags) {
        for (const [key, value] of Object.entries(
            conditions.flags
        )) {
            const actual =
                gameState.flags[key] ?? false;

            if (actual !== value) {
                return false;
            }
        }
    }

    if (conditions.items) {
        for (const itemId of conditions.items) {
            if (!gameState.inventory.includes(itemId)) {
                return false;
            }
        }
    }

    if (conditions.puzzles) {
        for (const puzzleId of conditions.puzzles) {
            if (
                !gameState.solvedPuzzles.includes(
                    puzzleId
                )
            ) {
                return false;
            }
        }
    }

    if (conditions.environment) {
        for (const [key, value] of Object.entries(
            conditions.environment
        )) {
            if (
                gameState.environment[key] !== value
            ) {
                return false;
            }
        }
    }

    return true;
}

export function isHotspotVisible(hotspot) {
    if (
        hotspot.type === "collect" &&
        gameState.flags[`collected_${hotspot.id}`]
    ) {
        return false;
    }

    return checkConditions(hotspot.conditions);
}
