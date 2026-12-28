export const STARLIGHT_ID = "starlight_final_alignment";

export const sigils = Object.freeze([
    "solar_sigil",
    "lunar_sigil",
    "stellar_sigil"
]);

export const symbols = Object.freeze([
    "태양","달","별","파도",
    "나무","산","바람","기억"
]);

export const solution = Object.freeze([2,7]);

export function getInstalledSigils(s) {
    const values = s.flags.starlightSigils;

    if (!Array.isArray(values)) return [];

    return [...new Set(
        values.filter(id => sigils.includes(id))
    )];
}

export function installSigil(s) {
    if (
        s.currentScene !== "starlight_sanctuary" ||
        !s.flags.stellarSigilClaimed ||
        s.flags.starlightActivated ||
        !sigils.includes(s.selectedItem) ||
        !s.inventory.includes(s.selectedItem)
    ) return false;

    const installed = getInstalledSigils(s);

    if (installed.includes(s.selectedItem)) return false;

    installed.push(s.selectedItem);

    s.flags.starlightSigils = installed;
    s.selectedItem = null;

    return true;
}

export function validRings(values) {
    return Array.isArray(values) &&
        values.length === 2 &&
        [0,1].every(i =>
            Number.isInteger(values[i]) &&
            values[i] >= 0 &&
            values[i] < 8
        );
}

export function getRings(s) {
    return validRings(s.flags.starlightRings)
        ? [...s.flags.starlightRings]
        : [0,0];
}

export function isAligned(values) {
    return validRings(values) &&
        solution.every((v,i) => values[i] === v);
}

export function canOperate(s) {
    return s.currentScene === "starlight_sanctuary" &&
        s.flags.stellarSigilClaimed === true &&
        sigils.every(id =>
            getInstalledSigils(s).includes(id) &&
            s.inventory.includes(id)
        ) &&
        s.environment.timeOfDay === "night" &&
        !s.flags.starlightActivated;
}

export function turnRing(s,index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index > 1
    ) return false;

    const values = getRings(s);

    values[index] = (values[index]+1)%8;

    s.flags.starlightRings = values;

    return true;
}

export function resetRings(s) {
    if (!canOperate(s)) return false;

    s.flags.starlightRings = [0,0];

    return true;
}

export function activateStarlight(s) {
    if (
        !canOperate(s) ||
        !isAligned(getRings(s))
    ) return false;

    s.flags.starlightActivated = true;

    if (!s.solvedPuzzles.includes(STARLIGHT_ID)) {
        s.solvedPuzzles.push(STARLIGHT_ID);
    }

    return true;
}

export function completeLastShore(s) {
    if (
        s.currentScene !== "last_shore" ||
        !s.flags.starlightActivated ||
        s.flags.lastShoreCompleted ||
        !s.discoveredClues.includes("last_shore_record")
    ) return false;

    s.flags.lastShoreCompleted = true;
    s.flags.expansionCompleted = true;

    return true;
}

export function getStarlightHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "waterfall_hideout" &&
        s.flags.stellarSigilClaimed &&
        !s.flags.starlightActivated
    ) {
        return hint(
            "exp-starlight-path",
            "세 인장이 모두 모였다.",
            "폭포 오른쪽 통로를 조사하자.",
            "별빛 성소로 이동하자."
        );
    }

    if (s.currentScene === "starlight_sanctuary") {
        if (s.flags.starlightActivated) {
            return hint(
                "exp-starlight-complete",
                "성소가 다시 깨어났다.",
                "성소 너머로 바다가 보인다.",
                "마지막 해안으로 이동하자."
            );
        }

        if (!s.discoveredClues.includes("starlight_record")) {
            return hint(
                "exp-starlight-record",
                "성소에는 마지막 기록이 남아 있다.",
                "왼쪽 석판을 조사하자.",
                "별빛 성소의 기록을 읽자."
            );
        }

        if (getInstalledSigils(s).length < 3) {
            return hint(
                "exp-starlight-sigils",
                "제단에는 세 개의 홈이 있다.",
                "태양, 달, 별의 인장이 필요하다.",
                "각 인장을 선택하고 제단을 조사하자."
            );
        }

        if (s.environment.timeOfDay !== "night") {
            return hint(
                "exp-starlight-night",
                "성소에는 별빛이 필요하다.",
                "시간을 바꾸는 제단을 이용하자.",
                "밤으로 전환한 뒤 성소로 돌아오자."
            );
        }

        return hint(
            "exp-starlight-rings",
            "길을 비추는 것과 남겨야 할 것을 생각하자.",
            "별은 길을 비추고 기억은 사라지지 않는다.",
            "바깥 고리는 별, 안쪽 고리는 기억으로 맞추자."
        );
    }

    if (s.currentScene === "last_shore") {
        if (!s.discoveredClues.includes("last_shore_record")) {
            return hint(
                "exp-last-shore-record",
                "해안에 마지막 이야기가 남아 있다.",
                "왼쪽의 오래된 기록을 조사하자.",
                "섬의 마지막 기록을 읽자."
            );
        }

        if (!s.flags.lastShoreCompleted) {
            return hint(
                "exp-last-shore-memory",
                "섬에서 발견한 이야기들을 떠올려 보자.",
                "바다를 바라보며 잠시 생각하자.",
                "해안 중앙에서 마지막 기억을 되새기자."
            );
        }

        return hint(
            "exp-last-shore-complete",
            "잊혀진 장소들의 탐험을 마쳤다.",
            "섬의 운명을 결정할 시간이 다가왔다.",
            "오른쪽 통로를 통해 섬의 중심부로 이동하자."
        );
    }

    return null;
}