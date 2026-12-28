export const CLOUD_ALTAR_ID = "cloud_altar_reflection";
export const WATERFALL_ID = "waterfall_chest_sequence";

export const sigils = Object.freeze([
    "solar_sigil",
    "lunar_sigil"
]);

export const chestSymbols = Object.freeze([
    "mountain",
    "tree",
    "waterfall",
    "moon"
]);

export const chestSolution = Object.freeze([
    "mountain",
    "waterfall",
    "tree",
    "moon"
]);

export const reflectorNames = Object.freeze([
    "북","북동","동","남동",
    "남","남서","서","북서"
]);

export function getReflector(s) {
    const value = s.flags.cloudReflector;

    return Number.isInteger(value) &&
        value >= 0 && value < 8
        ? value
        : 0;
}

export function getAttunedSigils(s) {
    const values = s.flags.cloudAttunedSigils;

    if (!Array.isArray(values)) return [];

    return [...new Set(
        values.filter(id => sigils.includes(id))
    )];
}

export function attuneCloudSigil(s) {
    if (
        s.currentScene !== "cloud_altar" ||
        !s.flags.solarSigilClaimed ||
        s.flags.cloudAltarActivated ||
        !sigils.includes(s.selectedItem) ||
        !s.inventory.includes(s.selectedItem)
    ) return false;

    const values = getAttunedSigils(s);

    if (values.includes(s.selectedItem)) {
        return false;
    }

    values.push(s.selectedItem);

    s.flags.cloudAttunedSigils = values;
    s.selectedItem = null;

    return true;
}

export function canOperateCloud(s) {
    return s.currentScene === "cloud_altar" &&
        s.flags.solarSigilClaimed === true &&
        sigils.every(id =>
            getAttunedSigils(s).includes(id) &&
            s.inventory.includes(id)
        ) &&
        s.environment.timeOfDay === "day" &&
        !s.flags.cloudAltarActivated;
}

export function turnReflector(s) {
    if (!canOperateCloud(s)) return false;

    s.flags.cloudReflector =
        (getReflector(s)+1)%8;

    return true;
}

export function resetReflector(s) {
    if (!canOperateCloud(s)) return false;

    s.flags.cloudReflector = 0;

    return true;
}

export function traceLight(direction) {
    if (
        !Number.isInteger(direction) ||
        direction < 0 ||
        direction > 7
    ) return false;

    return direction === 3;
}

export function activateCloudAltar(s) {
    if (
        !canOperateCloud(s) ||
        !traceLight(getReflector(s))
    ) return false;

    s.flags.cloudAltarActivated = true;

    if (!s.solvedPuzzles.includes(CLOUD_ALTAR_ID)) {
        s.solvedPuzzles.push(CLOUD_ALTAR_ID);
    }

    return true;
}

export function validChestSequence(values) {
    return Array.isArray(values) &&
        values.length <= 4 &&
        Array.from(values).every(
            value => chestSymbols.includes(value)
        );
}

export function getChestSequence(s) {
    return validChestSequence(s.flags.waterfallSequence)
        ? [...s.flags.waterfallSequence]
        : [];
}

export function canOperateChest(s) {
    return s.currentScene === "waterfall_hideout" &&
        s.flags.cloudAltarActivated === true &&
        !s.flags.waterfallChestOpened;
}

export function pressChestSymbol(s,symbol) {
    if (
        !canOperateChest(s) ||
        !chestSymbols.includes(symbol)
    ) return false;

    const values = getChestSequence(s);

    if (values.length >= 4) return false;

    values.push(symbol);
    s.flags.waterfallSequence = values;

    return true;
}

export function undoChestSymbol(s) {
    if (!canOperateChest(s)) return false;

    const values = getChestSequence(s);

    if (!values.length) return false;

    values.pop();
    s.flags.waterfallSequence = values;

    return true;
}

export function resetChest(s) {
    if (!canOperateChest(s)) return false;

    s.flags.waterfallSequence = [];

    return true;
}

export function isChestCorrect(values) {
    return validChestSequence(values) &&
        values.length === 4 &&
        chestSolution.every((v,i) => values[i] === v);
}

export function openWaterfallChest(s) {
    if (
        !canOperateChest(s) ||
        !isChestCorrect(getChestSequence(s))
    ) return false;

    s.flags.waterfallChestOpened = true;

    if (!s.solvedPuzzles.includes(WATERFALL_ID)) {
        s.solvedPuzzles.push(WATERFALL_ID);
    }

    return true;
}

export function claimStellarSigil(s) {
    if (
        s.currentScene !== "waterfall_hideout" ||
        !s.flags.waterfallChestOpened ||
        s.flags.stellarSigilClaimed
    ) return false;

    if (!s.inventory.includes("stellar_sigil")) {
        s.inventory.push("stellar_sigil");
    }

    s.flags.stellarSigilClaimed = true;

    return true;
}

export function getCloudWaterfallHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "forgotten_home" &&
        s.flags.solarSigilClaimed &&
        !s.flags.cloudAltarActivated
    ) {
        return hint(
            "exp-cloud-path",
            "산 정상에 오래된 제단이 있다.",
            "집 오른쪽의 산길을 조사하자.",
            "구름 제단으로 이동하자."
        );
    }

    if (s.currentScene === "cloud_altar") {
        if (s.flags.cloudAltarActivated) {
            return hint(
                "exp-cloud-complete",
                "빛이 숨겨진 장소를 가리킨다.",
                "제단 너머의 산길을 조사하자.",
                "폭포 은신처로 이동하자."
            );
        }

        if (!s.discoveredClues.includes("cloud_altar_record")) {
            return hint(
                "exp-cloud-record",
                "제단 근처에 빛에 관한 기록이 있다.",
                "왼쪽 석판을 조사하자.",
                "구름 제단의 기록을 읽자."
            );
        }

        const attuned = getAttunedSigils(s);

        if (!attuned.includes("solar_sigil")) {
            return hint(
                "exp-cloud-solar",
                "제단에는 두 인장이 필요하다.",
                "태양의 인장을 선택하자.",
                "제단을 조사하여 인장을 공명시키자."
            );
        }

        if (!attuned.includes("lunar_sigil")) {
            return hint(
                "exp-cloud-lunar",
                "두 번째 인장도 필요하다.",
                "달의 인장을 선택하자.",
                "제단을 조사하여 인장을 공명시키자."
            );
        }

        if (s.environment.timeOfDay !== "day") {
            return hint(
                "exp-cloud-day",
                "반사 장치에는 햇빛이 필요하다.",
                "시간을 바꾸는 제단을 찾아보자.",
                "낮으로 전환한 뒤 돌아오자."
            );
        }

        return hint(
            "exp-cloud-reflect",
            "반사경이 산 아래의 장소를 가리킨다.",
            "동쪽과 남쪽 사이의 방향을 생각하자.",
            "반사경을 남동쪽으로 맞추자."
        );
    }

    if (s.currentScene === "waterfall_hideout") {
        if (s.flags.stellarSigilClaimed) {
            return hint(
                "exp-waterfall-complete",
                "세 인장이 모두 모였다.",
                "폭포 너머에 마지막 성소가 있다.",
                "별빛 성소로 이어지는 길을 조사하자."
            );
        }

        if (s.flags.waterfallChestOpened) {
            return hint(
                "exp-waterfall-reward",
                "오래된 상자가 열렸다.",
                "상자 안에서 푸른빛이 보인다.",
                "별의 인장을 획득하자."
            );
        }

        if (!s.discoveredClues.includes("waterfall_record")) {
            return hint(
                "exp-waterfall-record",
                "폭포 뒤에 오래된 두루마리가 있다.",
                "왼쪽의 기록을 조사하자.",
                "은신처에 관한 기록을 읽자."
            );
        }

        return hint(
            "exp-waterfall-sequence",
            "기록에는 물이 흐르는 여정이 담겨 있다.",
            "산에서 떨어진 물이 나무를 적시고 달을 비춘다.",
            "산, 폭포, 나무, 달 순서로 입력하자."
        );
    }

    return null;
}