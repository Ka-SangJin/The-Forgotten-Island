export const IRRIGATION_ID = "greenhouse_irrigation";

export const initialValves = Object.freeze([0, 0, 0]);

export function validValves(v) {
    return (
        Array.isArray(v) &&
        v.length === 3 &&
        [0, 1, 2].every(i =>
            Number.isInteger(v[i]) &&
            v[i] >= 0 &&
            v[i] <= 3
        )
    );
}

export function getValves(s) {
    return validValves(s.flags.greenhouseValves)
        ? [...s.flags.greenhouseValves]
        : [...initialValves];
}

export function waterLevels(v) {
    if (!validValves(v)) return null;

    return [
        (v[0] + v[1]) % 4,
        (v[1] + v[2]) % 4,
        v[2]
    ];
}

export function irrigationAligned(v) {
    const levels = waterLevels(v);

    return !!levels &&
        levels[0] === 1 &&
        levels[1] === 3 &&
        levels[2] === 2;
}

export function canOperate(s) {
    return (
        s.currentScene === "greenhouse_interior" &&
        s.flags.mistBridgeRestored === true &&
        !s.flags.greenhouseBloomed
    );
}

export function turnValve(s, index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index > 2
    ) {
        return false;
    }

    const v = getValves(s);

    v[index] = (v[index] + 1) % 4;

    s.flags.greenhouseValves = v;

    return true;
}

export function resetValves(s) {
    if (!canOperate(s)) return false;

    s.flags.greenhouseValves = [...initialValves];

    return true;
}

export function bloomGreenhouse(s) {
    if (
        !canOperate(s) ||
        !irrigationAligned(getValves(s))
    ) {
        return false;
    }

    s.flags.greenhouseBloomed = true;

    if (!s.solvedPuzzles.includes(IRRIGATION_ID)) {
        s.solvedPuzzles.push(IRRIGATION_ID);
    }

    return true;
}

export function getGreenhouseHint(s) {
    if (
        s.currentScene !== "greenhouse_interior" &&
        s.currentScene !== "mist_greenhouse"
    ) {
        return null;
    }

    if (s.flags.greenhouseBloomed) {
        if (
            !s.flags.collected_collect_golden_seed &&
            !s.inventory.includes("golden_seed")
        ) {
            return {
                id: "exp-greenhouse-seed",
                title: "피어난 황금빛 꽃",
                steps: [
                    "온실의 식물에 변화가 생겼다.",
                    "꽃 가운데를 자세히 살펴보자.",
                    "온실 내부의 황금 씨앗을 획득하자."
                ]
            };
        }

        return null;
    }

    if (s.currentScene === "mist_greenhouse") {
        return {
            id: "exp-greenhouse-enter",
            title: "안개 속 온실",
            steps: [
                "온실 안에 살아 있는 식물이 있다.",
                "유리문 너머를 살펴보자.",
                "온실 내부로 들어가자."
            ]
        };
    }

    if (!s.discoveredClues.includes("greenhouse_gardener_record")) {
        return {
            id: "exp-greenhouse-record",
            title: "정원사의 기록",
            steps: [
                "누군가 이 식물을 관리했던 것 같다.",
                "급수 방법을 적어 둔 기록이 있을 것이다.",
                "온실 왼쪽의 작업대를 조사하자."
            ]
        };
    }

    if (irrigationAligned(getValves(s))) {
        return {
            id: "exp-greenhouse-ready",
            title: "흐르는 물",
            steps: [
                "세 물길의 수위가 알맞다.",
                "이제 물을 식물에 공급할 수 있다.",
                "급수 장치에서 급수 시작을 누르자."
            ]
        };
    }

    return {
        id: "exp-greenhouse-valves",
        title: "세 개의 물길",
        steps: [
            "밸브의 숫자가 아니라 물길의 수위를 맞춰야 한다.",
            "오른쪽 물길부터 맞추고 중앙과 왼쪽을 조절하자.",
            "밸브를 왼쪽부터 0, 1, 2로 맞추면 된다."
        ]
    };
}