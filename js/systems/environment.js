import { gameState } from "../core/state.js";

export const RELICS = Object.freeze({
    relic_sun: {
        id: "relic_sun",
        dimension: "timeOfDay",
        value: "day"
    },

    relic_moon: {
        id: "relic_moon",
        dimension: "timeOfDay",
        value: "night"
    },

    relic_high_tide: {
        id: "relic_high_tide",
        dimension: "tide",
        value: "high"
    },

    relic_low_tide: {
        id: "relic_low_tide",
        dimension: "tide",
        value: "low"
    }
});

export function getEnvironment() {
    return {
        ...gameState.environment
    };
}

export function getTimeOfDay() {
    return gameState.environment.timeOfDay;
}

export function getTide() {
    return gameState.environment.tide;
}

export function isDay() {
    return getTimeOfDay() === "day";
}

export function isNight() {
    return getTimeOfDay() === "night";
}

export function isHighTide() {
    return getTide() === "high";
}

export function isLowTide() {
    return getTide() === "low";
}

export function hasRelic(relicId) {
    return gameState.acquiredRelics.includes(
        relicId
    );
}

export function getAcquiredRelics() {
    return [
        ...gameState.acquiredRelics
    ];
}

export function acquireRelic(relicId) {
    if (!Object.hasOwn(RELICS, relicId)) {
        return false;
    }

    if (hasRelic(relicId)) {
        return false;
    }

    gameState.acquiredRelics.push(relicId);

    console.log(
        "Relic acquired:",
        relicId
    );

    return true;
}

export function activateRelic(relicId) {
    if (!Object.hasOwn(RELICS, relicId)) {
        return {
            success: false,
            changed: false,
            message: "알 수 없는 유물이다."
        };
    }

    const relic = RELICS[relicId];

    if (!hasRelic(relicId)) {
        return {
            success: false,
            changed: false,
            message: "아직 발견하지 못한 유물이다."
        };
    }

    const previous =
        gameState.environment[relic.dimension];

    if (previous === relic.value) {
        return {
            success: true,
            changed: false,
            message: "이미 같은 환경이 유지되고 있다."
        };
    }

    gameState.environment[relic.dimension] =
        relic.value;

    console.log(
        "Environment changed:",
        getEnvironment()
    );

    const messages = {
        relic_sun:
            "따뜻한 햇빛이 섬을 비추기 시작한다.",

        relic_moon:
            "빛이 사라지고 달빛이 섬을 감싼다.",

        relic_high_tide:
            "멀리서 바닷물이 차오르는 소리가 들린다.",

        relic_low_tide:
            "바닷물이 물러나며 숨겨진 길이 드러난다."
    };

    return {
        success: true,
        changed: true,
        message: messages[relicId]
    };
}