
import { gameState } from "../core/state.js";
import { puzzles } from "../data/puzzles.js";

import {
    getSelectedItem,
    hasItem,
    removeItem,
    deselectItem
} from "./inventory.js";

export function getPuzzle(puzzleId) {
    return puzzles[puzzleId] ?? null;
}

export function isPuzzleSolved(puzzleId) {
    return gameState.solvedPuzzles.includes(
        puzzleId
    );
}

export function attemptPuzzle(puzzleId) {
    const puzzle = getPuzzle(puzzleId);

    if (!puzzle) {
        console.error(
            "Puzzle not found:",
            puzzleId
        );

        return {
            success: false,
            message: "장치를 작동시킬 수 없다."
        };
    }

    if (isPuzzleSolved(puzzleId)) {
        return {
            success: false,
            message: puzzle.solvedMessage
        };
    }

    const selectedItem = getSelectedItem();

    if (puzzle.requiredItem) {
        if (!selectedItem) {
            return {
                success: false,
                message: puzzle.failureMessage
            };
        }

        if (
            selectedItem.id !== puzzle.requiredItem ||
            !hasItem(puzzle.requiredItem)
        ) {
            return {
                success: false,
                message: puzzle.wrongItemMessage
            };
        }
    }

    if (
        puzzle.consumeItem &&
        puzzle.requiredItem
    ) {
        removeItem(puzzle.requiredItem);
    }

    if (puzzle.effects?.flags) {
        Object.assign(
            gameState.flags,
            puzzle.effects.flags
        );
    }

    gameState.solvedPuzzles.push(puzzleId);

    deselectItem();

    console.log("Puzzle solved:", puzzleId);

    return {
        success: true,
        message: puzzle.successMessage
    };
}
