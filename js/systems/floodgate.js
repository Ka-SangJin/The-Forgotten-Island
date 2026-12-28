export const FLOODGATE_ID = "forgotten_floodgate_balance";

export const targetLevels = Object.freeze([2,4,1]);

export function validControls(values) {
    return Array.isArray(values) &&
        values.length === 3 &&
        [0,1,2].every(i =>
            Number.isInteger(values[i]) &&
            values[i] >= 0 &&
            values[i] < 5
        );
}

export function getControls(s) {
    return validControls(s.flags.floodgateControls)
        ? [...s.flags.floodgateControls]
        : [0,0,0];
}

export function waterLevels(values) {
    if (!validControls(values)) return null;

    const [a,b,c] = values;

    return [
        (a+b)%5,
        (b+c)%5,
        (a+c)%5
    ];
}

export function isBalanced(values) {
    const levels = waterLevels(values);

    return levels !== null &&
        targetLevels.every((v,i) => levels[i] === v);
}

export function canOperate(s) {
    return s.currentScene === "forgotten_floodgate" &&
        s.flags.ancientTreeOpened === true &&
        !s.flags.floodgateOpened;
}

export function turnControl(s,index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index > 2
    ) return false;

    const values = getControls(s);

    values[index] = (values[index]+1)%5;

    s.flags.floodgateControls = values;

    return true;
}

export function resetControls(s) {
    if (!canOperate(s)) return false;

    s.flags.floodgateControls = [0,0,0];

    return true;
}

export function openFloodgate(s) {
    if (
        !canOperate(s) ||
        !isBalanced(getControls(s))
    ) return false;

    s.flags.floodgateOpened = true;

    if (!s.solvedPuzzles.includes(FLOODGATE_ID)) {
        s.solvedPuzzles.push(FLOODGATE_ID);
    }

    return true;
}

export function getFloodgateHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "secret_passage" &&
        s.flags.ancientTreeOpened
    ) {
        return hint(
            "exp-floodgate-path",
            "오래된 수로가 다른 장소로 이어진다.",
            "통로 끝의 계단을 살펴보자.",
            "잊혀진 수문으로 이동하자."
        );
    }

    if (s.currentScene !== "forgotten_floodgate") {
        return null;
    }

    if (s.flags.floodgateOpened) {
        return hint(
            "exp-floodgate-open",
            "오래된 수문이 다시 열렸다.",
            "물이 섬의 정원으로 흐르기 시작한다.",
            "수문 너머의 길을 조사하자."
        );
    }

    if (!s.discoveredClues.includes("floodgate_record")) {
        return hint(
            "exp-floodgate-record",
            "수문 근처에 관리자의 기록이 남아 있다.",
            "왼쪽 수로의 석판을 조사하자.",
            "수문 관리자의 기록을 읽자."
        );
    }

    if (isBalanced(getControls(s))) {
        return hint(
            "exp-floodgate-ready",
            "세 수로의 수위가 균형을 이루었다.",
            "이제 수문을 움직일 수 있다.",
            "수문 개방 버튼을 누르자."
        );
    }

    return hint(
        "exp-floodgate-balance",
        "각 조절기는 두 수로에 영향을 준다.",
        "목표 수위는 왼쪽 2, 가운데 4, 오른쪽 1이다.",
        "조절기를 왼쪽부터 2, 0, 4로 설정하자."
    );
}