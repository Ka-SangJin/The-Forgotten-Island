import { gameState } from "../core/state.js";

import { altars } from "../data/altars.js";

import {
    checkConditions
} from "./conditions.js";

import {
    getCurrentInspection
} from "./inspection.js";

import {
    hasRelic,
    activateRelic
} from "./environment.js";

export function getAltar(altarId) {
    return altars[altarId] ?? null;
}

export function getAltars() {
    return Object.values(altars);
}

export function isAltarUnlocked(altarId) {
    const altar = getAltar(altarId);

    if (!altar) {
        return false;
    }

    return checkConditions(
        altar.conditions
    );
}

export function canUseAltar(altarId) {
    const altar = getAltar(altarId);

    if (!altar) {
        return false;
    }

    if (!isAltarUnlocked(altarId)) {
        return false;
    }

    if (
        gameState.currentScene !==
        altar.scene
    ) {
        return false;
    }

    const inspection =
        getCurrentInspection();

    if (altar.inspection) {
        return (
            inspection?.id ===
            altar.inspection
        );
    }

    return !inspection;
}

export function getCurrentAltar() {
    return getAltars().find(
        altar => canUseAltar(altar.id)
    ) ?? null;
}

export function useAltarRelic(
    altarId,
    relicId
) {
    if (!canUseAltar(altarId)) {
        return {
            success: false,
            changed: false,
            message:
                "이곳에서는 제단을 사용할 수 없다."
        };
    }

    if (!hasRelic(relicId)) {
        return {
            success: false,
            changed: false,
            message:
                "아직 발견하지 못한 유물이다."
        };
    }

    return activateRelic(relicId);
}