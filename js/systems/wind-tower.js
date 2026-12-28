export const WIND_PUZZLE_ID = "wind_tower_alignment";

export const directions = Object.freeze([
    "북", "동", "남", "서"
]);

export const solution = Object.freeze([
    1, 2, 3, 0
]);

export function validDirections(values) {
    return Array.isArray(values) &&
        values.length === 4 &&
        [0, 1, 2, 3].every(i =>
            Number.isInteger(values[i]) &&
            values[i] >= 0 &&
            values[i] < 4
        );
}

export function getDirections(s) {
    return validDirections(s.flags.windDirections)
        ? [...s.flags.windDirections]
        : [0, 0, 0, 0];
}

export function isAligned(values) {
    return validDirections(values) &&
        solution.every((v, i) => values[i] === v);
}

export function canOperate(s) {
    return s.currentScene === "wind_tower" &&
        s.flags.observatoryActivated === true &&
        !s.flags.windTowerSolved;
}

export function turnDirection(s, index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 || index > 3
    ) {
        return false;
    }

    const values = getDirections(s);

    values[index] = (values[index] + 1) % 4;

    s.flags.windDirections = values;

    return true;
}

export function resetDirections(s) {
    if (!canOperate(s)) return false;

    s.flags.windDirections = [0, 0, 0, 0];

    return true;
}

export function ringBells(s) {
    if (!canOperate(s)) {
        return { success: false, reason: "unavailable" };
    }

    const values = getDirections(s);

    if (!isAligned(values)) {
        return {
            success: false,
            reason: "misaligned"
        };
    }

    s.flags.windTowerSolved = true;

    if (!s.solvedPuzzles.includes(WIND_PUZZLE_ID)) {
        s.solvedPuzzles.push(WIND_PUZZLE_ID);
    }

    return {
        success: true,
        sequence: [0, 1, 2, 3]
    };
}

export function getWindTowerHint(s) {
    if (s.currentScene !== "wind_tower") return null;

    const hint = (id, ...steps) => ({ id, steps });

    if (s.flags.windTowerSolved) {
        if (
            !s.inventory.includes("lost_bronze_gear") &&
            !s.flags.collected_collect_lost_bronze_gear
        ) {
            return hint(
                "exp-wind-reward",
                "종소리와 함께 작은 보관함이 열렸다.",
                "탑 아래쪽의 보관함을 조사하자.",
                "청동 톱니바퀴를 획득하자."
            );
        }

        return hint(
            "exp-wind-complete",
            "바람의 탑이 다시 움직이기 시작했다.",
            "청동 톱니바퀴는 다른 장치에 사용될 것이다.",
            "온실에서 얻은 황금 씨앗의 사용처를 찾아보자."
        );
    }

    if (!s.discoveredClues.includes("wind_keeper_record")) {
        return hint(
            "exp-wind-record",
            "바람지기가 남긴 기록이 있다.",
            "탑의 왼쪽 석판을 살펴보자.",
            "바람지기의 기록을 읽자."
        );
    }

    return hint(
        "exp-wind-directions",
        "네 종에는 각각 다른 방향의 바람이 필요하다.",
        "해가 뜨는 방향부터 시계 방향으로 생각하자.",
        "첫째부터 동, 남, 서, 북으로 맞추고 종을 울리자."
    );
}