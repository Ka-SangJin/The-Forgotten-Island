export const OBSERVATORY_ID = "valley_alignment";

export const symbols = Object.freeze([
    "태양", "달", "별", "파도", "나무", "산"
]);

export const solution = Object.freeze([1, 2, 3]);

export function validRings(rings) {
    return Array.isArray(rings) &&
        rings.length === 3 &&
        [0, 1, 2].every(i =>
            Number.isInteger(rings[i]) &&
            rings[i] >= 0 &&
            rings[i] < 6
        );
}

export function getRings(s) {
    return validRings(s.flags.observatoryRings)
        ? [...s.flags.observatoryRings]
        : [0, 0, 0];
}

export function aligned(rings) {
    return validRings(rings) &&
        solution.every((v, i) => rings[i] === v);
}

export function canOperate(s) {
    return s.currentScene === "valley_observatory" &&
        s.flags.greenhouseBloomed === true &&
        s.environment.timeOfDay === "night" &&
        s.flags.observatoryDiscInstalled === true &&
        !s.flags.observatoryActivated;
}

export function installDisc(s) {
    if (
        s.currentScene !== "valley_observatory" ||
        !s.flags.greenhouseBloomed ||
        s.flags.observatoryDiscInstalled ||
        s.flags.observatoryActivated ||
        !s.inventory.includes("astronomical_disc") ||
        s.selectedItem !== "astronomical_disc"
    ) {
        return false;
    }

    s.flags.observatoryDiscInstalled = true;
    s.inventory = s.inventory.filter(
        id => id !== "astronomical_disc"
    );
    s.selectedItem = null;

    return true;
}

export function turnRing(s, index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 || index > 2
    ) {
        return false;
    }

    const rings = getRings(s);
    rings[index] = (rings[index] + 1) % 6;
    s.flags.observatoryRings = rings;

    return true;
}

export function resetRings(s) {
    if (!canOperate(s)) return false;

    s.flags.observatoryRings = [0, 0, 0];
    return true;
}

export function activateObservatory(s) {
    if (!canOperate(s) || !aligned(getRings(s))) {
        return false;
    }

    s.flags.observatoryActivated = true;

    if (!s.solvedPuzzles.includes(OBSERVATORY_ID)) {
        s.solvedPuzzles.push(OBSERVATORY_ID);
    }

    return true;
}

export function getObservatoryHint(s) {
    const hint = (id, ...steps) => ({ id, steps });

    if (
        s.currentScene === "mist_greenhouse" &&
        s.flags.greenhouseBloomed &&
        s.flags.collected_collect_golden_seed &&
        !s.flags.observatoryActivated
    ) {
        return hint(
            "exp-observatory-path",
            "온실 너머에도 오래된 시설이 남아 있다.",
            "온실 오른쪽의 새로운 길을 살펴보자.",
            "계곡 전망대로 이동하자."
        );
    }

    if (s.currentScene !== "valley_observatory") {
        return null;
    }

    if (s.flags.observatoryActivated) {
        return hint(
            "exp-observatory-complete",
            "별자리 장치가 깨어났다.",
            "전망대 너머에서 바람 소리가 들린다.",
            "전망대의 새로운 길을 조사하자."
        );
    }

    if (!s.discoveredClues.includes("observatory_record")) {
        return hint(
            "exp-observatory-record",
            "세 기둥에 관측자의 흔적이 남아 있다.",
            "기둥의 기록을 자세히 읽어 보자.",
            "왼쪽 석조 기둥을 조사하자."
        );
    }

    if (!s.flags.observatoryDiscInstalled) {
        return hint(
            "exp-observatory-disc",
            "중앙 장치의 둥근 홈이 비어 있다.",
            "오른쪽 기둥 근처에서 천문 원판을 찾자.",
            "천문 원판을 선택하고 중앙 장치를 누르자."
        );
    }

    if (s.environment.timeOfDay !== "night") {
        return hint(
            "exp-observatory-night",
            "낮에는 별자리의 빛을 볼 수 없다.",
            "달의 유물을 사용해야 한다.",
            "환경 전환 제단에서 밤으로 바꾸고 돌아오자."
        );
    }

    return hint(
        "exp-observatory-rings",
        "세 관측 고리는 하늘과 바다를 연결한다.",
        "관측자의 기록에 적힌 순서를 떠올리자.",
        "바깥쪽부터 달, 별, 파도로 정렬하고 작동시키자."
    );
}