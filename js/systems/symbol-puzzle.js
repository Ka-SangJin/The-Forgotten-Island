import {
    gameState
} from "../core/state.js";

import {
    symbolPuzzles
} from "../data/symbol-puzzles.js";

export function getSymbolPuzzle(puzzleId) {
    return symbolPuzzles[puzzleId] ?? null;
}

export function isSymbolPuzzleSolved(puzzleId) {
    return gameState.solvedPuzzles.includes(
        puzzleId
    );
}

export function attemptSymbolPuzzle(
    puzzleId,
    sequence
) {
    const puzzle = getSymbolPuzzle(puzzleId);

    if (!puzzle) {
        return {
            success: false,
            message: "존재하지 않는 장치다."
        };
    }

    if (isSymbolPuzzleSolved(puzzleId)) {
        return {
            success: true,
            alreadySolved: true,
            message: puzzle.solvedMessage
        };
    }

    if (!Array.isArray(sequence)) {
        return {
            success: false,
            message: "올바르지 않은 입력이다."
        };
    }

    if (sequence.length !== puzzle.answer.length) {
        return {
            success: false,
            message: "모든 문양을 입력해야 한다."
        };
    }

    const validSymbols = sequence.every(
        symbol => puzzle.availableSymbols.includes(symbol)
    );

    if (!validSymbols) {
        return {
            success: false,
            message: "알 수 없는 문양이다."
        };
    }

    const correct = sequence.every(
        (symbol, index) =>
            symbol === puzzle.answer[index]
    );

    if (!correct) {
        return {
            success: false,
            message: puzzle.failureMessage
        };
    }

    if (puzzle.effects?.flags) {
        Object.assign(
            gameState.flags,
            puzzle.effects.flags
        );
    }

    gameState.solvedPuzzles.push(puzzleId);

    console.log(
        "Symbol puzzle solved:",
        puzzleId
    );

    return {
        success: true,
        alreadySolved: false,
        message: puzzle.successMessage
    };
}