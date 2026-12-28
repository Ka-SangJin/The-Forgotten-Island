import {
    gameState
} from "../core/state.js";

import {
    lightPuzzles
} from "../data/light-puzzles.js";

import {
    checkConditions
} from "./conditions.js";

const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
};

const REFLECTIONS = {
    slash: {
        up: "right",
        right: "up",
        down: "left",
        left: "down"
    },

    backslash: {
        up: "left",
        left: "up",
        down: "right",
        right: "down"
    }
};

export function getLightPuzzle(puzzleId) {
    return Object.hasOwn(lightPuzzles, puzzleId)
        ? lightPuzzles[puzzleId]
        : null;
}

export function isLightPuzzleSolved(puzzleId) {
    return gameState.solvedPuzzles.includes(
        puzzleId
    );
}

export function canUseLightPuzzle(puzzleId) {
    const puzzle = getLightPuzzle(puzzleId);

    return Boolean(
        puzzle &&
        checkConditions(puzzle.conditions)
    );
}

export function createMirrorState(puzzleId) {
    const puzzle = getLightPuzzle(puzzleId);

    if (!puzzle) {
        return {};
    }

    return Object.fromEntries(
        puzzle.mirrors.map(mirror => [
            mirror.id,
            mirror.orientation
        ])
    );
}

export function rotateMirror(
    mirrorState,
    mirrorId
) {
    if (!Object.hasOwn(mirrorState, mirrorId)) {
        return { ...mirrorState };
    }

    const current = mirrorState[mirrorId];

    if (
        current !== "slash" &&
        current !== "backslash"
    ) {
        return { ...mirrorState };
    }

    return {
        ...mirrorState,

        [mirrorId]:
            current === "slash"
                ? "backslash"
                : "slash"
    };
}

export function reflectDirection(
    direction,
    orientation
) {
    return REFLECTIONS[orientation]?.[direction]
        ?? null;
}

export function traceLight(
    puzzleId,
    mirrorState
) {
    const puzzle = getLightPuzzle(puzzleId);

    if (!puzzle) {
        return {
            reachedTarget: false,
            path: [],
            reason: "invalid-puzzle"
        };
    }

    if (
        !mirrorState ||
        typeof mirrorState !== "object"
    ) {
        return {
            reachedTarget: false,
            path: [],
            reason: "invalid-mirrors"
        };
    }

    for (const mirror of puzzle.mirrors) {
        const orientation =
            mirrorState[mirror.id];

        if (
            orientation !== "slash" &&
            orientation !== "backslash"
        ) {
            return {
                reachedTarget: false,
                path: [],
                reason: "invalid-mirrors"
            };
        }
    }

    let x = puzzle.source.x;
    let y = puzzle.source.y;

    let direction =
        puzzle.source.direction;

    const path = [{ x, y }];

    const visited = new Set();

    while (true) {
        const stateKey =
            `${x},${y},${direction}`;

        if (visited.has(stateKey)) {
            return {
                reachedTarget: false,
                path,
                reason: "loop"
            };
        }

        visited.add(stateKey);

        const vector = DIRECTIONS[direction];

        if (!vector) {
            return {
                reachedTarget: false,
                path,
                reason: "invalid-direction"
            };
        }

        x += vector.x;
        y += vector.y;

        if (
            x < 0 ||
            y < 0 ||
            x >= puzzle.columns ||
            y >= puzzle.rows
        ) {
            return {
                reachedTarget: false,
                path,
                reason: "outside"
            };
        }

        path.push({ x, y });

        if (
            x === puzzle.target.x &&
            y === puzzle.target.y
        ) {
            return {
                reachedTarget: true,
                path,
                reason: "target"
            };
        }

        const obstacle =
            puzzle.obstacles?.find(
                obstacle =>
                    obstacle.x === x &&
                    obstacle.y === y
            );

        if (obstacle) {
            return {
                reachedTarget: false,
                path,
                reason: "blocked"
            };
        }

        const mirror = puzzle.mirrors.find(
            mirror =>
                mirror.x === x &&
                mirror.y === y
        );

        if (mirror) {
            direction = reflectDirection(
                direction,
                mirrorState[mirror.id]
            );
        }
    }
}

export function attemptLightPuzzle(
    puzzleId,
    mirrorState
) {
    const puzzle = getLightPuzzle(puzzleId);

    if (!puzzle) {
        return {
            success: false,
            message: "존재하지 않는 장치다."
        };
    }

    if (isLightPuzzleSolved(puzzleId)) {
        return {
            success: true,
            alreadySolved: true,
            message: puzzle.solvedMessage
        };
    }

    if (!canUseLightPuzzle(puzzleId)) {
        return {
            success: false,
            message: puzzle.lockedMessage
        };
    }

    const result = traceLight(
        puzzleId,
        mirrorState
    );

    if (!result.reachedTarget) {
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
        "Light puzzle solved:",
        puzzleId
    );

    return {
        success: true,
        alreadySolved: false,
        message: puzzle.successMessage
    };
}