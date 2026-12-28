import { gameState } from "../core/state.js";

import {
    balancePuzzles
} from "../data/balance-puzzles.js";

import {
    checkConditions
} from "./conditions.js";

import {
    hasRelic
} from "./environment.js";

export function getBalancePuzzle(puzzleId) {
    return Object.hasOwn(balancePuzzles, puzzleId)
        ? balancePuzzles[puzzleId]
        : null;
}

export function isBalancePuzzleSolved(puzzleId) {
    return gameState.solvedPuzzles.includes(
        puzzleId
    );
}

export function canUseBalancePuzzle(puzzleId) {
    const puzzle = getBalancePuzzle(puzzleId);

    if (!puzzle) {
        return false;
    }

    if (
        puzzle.requiredScene &&
        gameState.currentScene !==
            puzzle.requiredScene
    ) {
        return false;
    }

    if (!checkConditions(puzzle.conditions)) {
        return false;
    }

    return (puzzle.requiredRelics ?? []).every(
        relicId => hasRelic(relicId)
    );
}

export function createBalanceConfiguration(
    puzzleId
) {
    const puzzle = getBalancePuzzle(puzzleId);

    return puzzle
        ? [...puzzle.initial]
        : null;
}

export function isValidBalanceConfiguration(
    puzzleId,
    configuration
) {
    const puzzle = getBalancePuzzle(puzzleId);

    if (!puzzle || !Array.isArray(configuration)) {
        return false;
    }

    if (
        configuration.length !==
        puzzle.rings.length
    ) {
        return false;
    }

    return Array.from(configuration).every(
        value =>
            Number.isInteger(value) &&
            value >= 0 &&
            value < puzzle.positions
    );
}

export function rotateBalanceRing(
    puzzleId,
    configuration,
    controlIndex
) {
    const puzzle = getBalancePuzzle(puzzleId);

    if (
        !puzzle ||
        !isValidBalanceConfiguration(
            puzzleId,
            configuration
        )
    ) {
        return null;
    }

    if (
        !Number.isInteger(controlIndex) ||
        controlIndex < 0 ||
        controlIndex >= puzzle.controls.length
    ) {
        return null;
    }

    const control =
        puzzle.controls[controlIndex];

    return configuration.map(
        (value, index) =>
            (
                value +
                control[index] +
                puzzle.positions
            ) % puzzle.positions
    );
}

export function getBalanceStatus(
    puzzleId,
    configuration
) {
    const puzzle = getBalancePuzzle(puzzleId);

    if (
        !puzzle ||
        !isValidBalanceConfiguration(
            puzzleId,
            configuration
        )
    ) {
        return null;
    }

    const aligned = configuration.map(
        (value, index) =>
            value === puzzle.answer[index]
    );

    const alignedCount =
        aligned.filter(Boolean).length;

    return {
        aligned,
        alignedCount,

        total: puzzle.rings.length,

        solved: aligned.every(Boolean)
    };
}

export function attemptBalancePuzzle(
    puzzleId,
    configuration
) {
    const puzzle = getBalancePuzzle(puzzleId);

    if (!puzzle) {
        return {
            success: false,
            message: "존재하지 않는 장치다."
        };
    }

    if (!canUseBalancePuzzle(puzzleId)) {
        return {
            success: false,
            message: puzzle.lockedMessage
        };
    }

    if (isBalancePuzzleSolved(puzzleId)) {
        return {
            success: true,
            alreadySolved: true,
            message: puzzle.solvedMessage
        };
    }

    const status = getBalanceStatus(
        puzzleId,
        configuration
    );

    if (!status) {
        return {
            success: false,
            message: "잘못된 장치 상태다."
        };
    }

    if (!status.solved) {
        return {
            success: false,
            message: puzzle.failureMessage,
            status
        };
    }

    if (puzzle.effects?.flags) {
        Object.assign(
            gameState.flags,
            puzzle.effects.flags
        );
    }

    gameState.solvedPuzzles.push(
        puzzleId
    );

    console.log(
        `Balance puzzle solved: ${puzzleId}`
    );

    return {
        success: true,
        alreadySolved: false,
        message: puzzle.successMessage,
        status
    };
}