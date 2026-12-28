export const MEMORY_BRIDGE_ID = "memory_bridge_seal";

export const symbols = Object.freeze([
    "sun","moon","wave","star"
]);

export const solution = Object.freeze([
    "wave","moon","star","sun"
]);

export function validSequence(values) {
    return Array.isArray(values) &&
        values.length <= 4 &&
        Array.from(values).every(
            value => symbols.includes(value)
        );
}

export function getSequence(s) {
    return validSequence(s.flags.memoryBridgeSequence)
        ? [...s.flags.memoryBridgeSequence]
        : [];
}

export function isCorrect(values) {
    return validSequence(values) &&
        values.length === solution.length &&
        solution.every((v,i) => values[i] === v);
}

export function attuneBridge(s) {
    if (
        s.currentScene !== "memory_bridge" ||
        !s.flags.moonClockActivated ||
        s.flags.memoryBridgeAttuned ||
        s.flags.memoryBridgeOpened ||
        s.selectedItem !== "lunar_sigil" ||
        !s.inventory.includes("lunar_sigil")
    ) return false;

    s.flags.memoryBridgeAttuned = true;
    s.selectedItem = null;

    // Keep the sigil for the final sanctuary.
    return true;
}

export function canOperate(s) {
    return s.currentScene === "memory_bridge" &&
        s.flags.moonClockActivated === true &&
        s.flags.memoryBridgeAttuned === true &&
        !s.flags.memoryBridgeOpened;
}

export function pressSymbol(s,symbol) {
    if (
        !canOperate(s) ||
        !symbols.includes(symbol)
    ) return false;

    const values = getSequence(s);

    if (values.length >= 4) return false;

    values.push(symbol);

    s.flags.memoryBridgeSequence = values;

    return true;
}

export function resetSequence(s) {
    if (!canOperate(s)) return false;

    s.flags.memoryBridgeSequence = [];

    return true;
}

export function undoSymbol(s) {
    if (!canOperate(s)) return false;

    const values = getSequence(s);

    if (!values.length) return false;

    values.pop();
    s.flags.memoryBridgeSequence = values;

    return true;
}

export function openMemoryBridge(s) {
    if (
        !canOperate(s) ||
        !isCorrect(getSequence(s))
    ) return false;

    s.flags.memoryBridgeOpened = true;

    if (!s.solvedPuzzles.includes(MEMORY_BRIDGE_ID)) {
        s.solvedPuzzles.push(MEMORY_BRIDGE_ID);
    }

    return true;
}

export function claimSolarSigil(s) {
    if (
        s.currentScene !== "forgotten_home" ||
        !s.flags.memoryBridgeOpened ||
        !s.discoveredClues.includes("archive_resident_record") ||
        !s.discoveredClues.includes("forgotten_home_diary") ||
        s.flags.solarSigilClaimed
    ) return false;

    if (!s.inventory.includes("solar_sigil")) {
        s.inventory.push("solar_sigil");
    }

    s.flags.solarSigilClaimed = true;

    return true;
}

export function getMemoryBridgeHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "moon_clock" &&
        s.flags.lunarSigilClaimed &&
        !s.flags.memoryBridgeOpened
    ) {
        return hint(
            "exp-bridge-path",
            "달의 인장이 새로운 길을 가리킨다.",
            "시계의 방 오른쪽을 조사하자.",
            "기억의 다리로 이동하자."
        );
    }

    if (s.currentScene === "memory_bridge") {
        if (s.flags.memoryBridgeOpened) {
            return hint(
                "exp-bridge-complete",
                "기억의 다리의 봉인이 풀렸다.",
                "열린 문 너머에 기록 보관소가 있다.",
                "다리를 건너 기록 보관소로 이동하자."
            );
        }

        if (!s.discoveredClues.includes("memory_bridge_record")) {
            return hint(
                "exp-bridge-record",
                "다리 근처에 오래된 문장이 새겨져 있다.",
                "왼쪽 석판을 조사하자.",
                "기억의 다리에 관한 기록을 읽자."
            );
        }

        if (!s.flags.memoryBridgeAttuned) {
            return hint(
                "exp-bridge-sigil",
                "봉인에는 달의 문양이 새겨져 있다.",
                "달빛 시계에서 얻은 인장을 사용하자.",
                "달의 인장을 선택하고 봉인 장치를 조사하자."
            );
        }

        return hint(
            "exp-bridge-sequence",
            "섬의 하루가 시작되기 전의 기억이다.",
            "바다와 달, 별, 떠오르는 태양을 생각하자.",
            "파도, 달, 별, 태양 순서로 입력하자."
        );
    }

    if (s.currentScene === "memory_archive") {
        if (!s.discoveredClues.includes("archive_resident_record")) {
            return hint(
                "exp-archive-record",
                "기록 보관소에는 주민들의 이야기가 남아 있다.",
                "가운데 책상 위의 문서를 조사하자.",
                "마지막 주민의 기록을 읽자."
            );
        }

        if (!s.discoveredClues.includes("archive_sanctuary_record")) {
            return hint(
                "exp-archive-sanctuary",
                "별빛 성소에 관한 기록도 남아 있다.",
                "왼쪽 서가를 조사하자.",
                "세 인장에 관한 기록을 읽자."
            );
        }

        return hint(
            "exp-archive-home",
            "마지막 주민이 살았던 집이 가까이 있다.",
            "보관소 오른쪽의 통로를 살펴보자.",
            "잊혀진 집으로 이동하자."
        );
    }

    if (s.currentScene === "forgotten_home") {
        if (!s.discoveredClues.includes("forgotten_home_diary")) {
            return hint(
                "exp-home-diary",
                "누군가의 마지막 일기가 남아 있다.",
                "책상 위의 일기를 조사하자.",
                "주민이 남긴 마지막 이야기를 읽자."
            );
        }

        if (!s.flags.solarSigilClaimed) {
            return hint(
                "exp-home-solar",
                "주민은 소중한 물건을 집에 남겼다.",
                "오래된 보관함을 살펴보자.",
                "태양의 인장을 획득하자."
            );
        }

        return hint(
            "exp-home-complete",
            "태양의 인장과 달의 인장을 얻었다.",
            "높은 산 위에 또 다른 장치가 있다.",
            "구름 제단으로 이어지는 길을 조사하자."
        );
    }

    return null;
}