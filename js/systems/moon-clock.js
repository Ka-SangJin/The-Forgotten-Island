export const MOON_CLOCK_ID = "moon_clock_alignment";

export const phases = Object.freeze([
    "삭",
    "초승달",
    "상현달",
    "차오르는 달",
    "보름달",
    "기우는 달",
    "하현달",
    "그믐달"
]);

export const solution = Object.freeze([1,4,7]);

export function validPhases(values) {
    return Array.isArray(values) &&
        values.length === 3 &&
        [0,1,2].every(i =>
            Number.isInteger(values[i]) &&
            values[i] >= 0 &&
            values[i] < 8
        );
}

export function getPhases(s) {
    return validPhases(s.flags.moonClockPhases)
        ? [...s.flags.moonClockPhases]
        : [0,0,0];
}

export function isAligned(values) {
    return validPhases(values) &&
        solution.every((v,i) => values[i] === v);
}

export function installGear(s) {
    if (
        s.currentScene !== "moon_clock" ||
        !s.flags.rainGardenRestored ||
        s.flags.moonClockGearInstalled ||
        s.flags.moonClockActivated ||
        s.selectedItem !== "lost_bronze_gear" ||
        !s.inventory.includes("lost_bronze_gear")
    ) return false;

    s.inventory = s.inventory.filter(
        id => id !== "lost_bronze_gear"
    );

    s.selectedItem = null;
    s.flags.moonClockGearInstalled = true;

    return true;
}

export function canOperate(s) {
    return s.currentScene === "moon_clock" &&
        s.flags.rainGardenRestored === true &&
        s.flags.moonClockGearInstalled === true &&
        s.environment.timeOfDay === "night" &&
        !s.flags.moonClockActivated;
}

export function turnPhase(s,index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index > 2
    ) return false;

    const values = getPhases(s);

    values[index] = (values[index]+1)%8;
    s.flags.moonClockPhases = values;

    return true;
}

export function resetPhases(s) {
    if (!canOperate(s)) return false;

    s.flags.moonClockPhases = [0,0,0];

    return true;
}

export function activateMoonClock(s) {
    if (
        !canOperate(s) ||
        !isAligned(getPhases(s))
    ) return false;

    s.flags.moonClockActivated = true;

    if (!s.solvedPuzzles.includes(MOON_CLOCK_ID)) {
        s.solvedPuzzles.push(MOON_CLOCK_ID);
    }

    return true;
}

export function claimLunarSigil(s) {
    if (
        s.currentScene !== "moon_clock" ||
        !s.flags.moonClockActivated ||
        s.flags.lunarSigilClaimed
    ) return false;

    if (!s.inventory.includes("lunar_sigil")) {
        s.inventory.push("lunar_sigil");
    }

    s.flags.lunarSigilClaimed = true;

    return true;
}

export function getMoonClockHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "rain_garden" &&
        s.flags.rainGardenRestored &&
        !s.flags.moonClockActivated
    ) {
        return hint(
            "exp-clock-path",
            "정원 너머에 오래된 시계가 있다.",
            "정원 오른쪽 길을 살펴보자.",
            "달빛 시계의 방으로 이동하자."
        );
    }

    if (s.currentScene !== "moon_clock") return null;

    if (s.flags.moonClockActivated) {
        if (!s.flags.lunarSigilClaimed) {
            return hint(
                "exp-clock-reward",
                "시계가 달의 힘을 되찾았다.",
                "시계 아래에 작은 인장이 나타났다.",
                "달의 인장을 획득하자."
            );
        }

        return hint(
            "exp-clock-complete",
            "달의 인장을 얻었다.",
            "인장은 다른 봉인을 여는 데 필요하다.",
            "기억의 다리로 이어지는 길을 살펴보자."
        );
    }

    if (!s.discoveredClues.includes("moon_clock_record")) {
        return hint(
            "exp-clock-record",
            "달의 시간을 기록한 문서가 남아 있다.",
            "방 왼쪽의 기록을 살펴보자.",
            "시계지기의 기록을 읽자."
        );
    }

    if (!s.flags.moonClockGearInstalled) {
        return hint(
            "exp-clock-gear",
            "시계의 톱니바퀴가 사라졌다.",
            "바람의 탑에서 얻은 부품을 사용하자.",
            "청동 톱니바퀴를 선택하고 시계를 조사하자."
        );
    }

    if (s.environment.timeOfDay !== "night") {
        return hint(
            "exp-clock-night",
            "이 시계는 달빛으로 움직인다.",
            "시간을 바꾸는 제단을 찾아보자.",
            "밤으로 전환한 뒤 돌아오자."
        );
    }

    return hint(
        "exp-clock-phases",
        "달의 시작과 완성, 마지막 모습을 기억하자.",
        "차오르기 시작하는 달과 가득 찬 달, 사라지기 직전의 달이다.",
        "초승달, 보름달, 그믐달 순서로 맞추자."
    );
}