export const RAIN_GARDEN_ID = "rain_garden_flow";

export const directions = Object.freeze([
    "북", "동", "남", "서"
]);

// 0=N, 1=E, 2=S, 3=W
// Water enters from west.
// Gate A turns the water south.
// Gate B turns it east.
// Gate C turns it north.

const basePorts = [
    [3,2],
    [0,1],
    [3,0]
];

export function validGates(values) {
    return Array.isArray(values) &&
        values.length === 3 &&
        [0,1,2].every(i =>
            Number.isInteger(values[i]) &&
            values[i] >= 0 &&
            values[i] < 4
        );
}

export function getGates(s) {
    return validGates(s.flags.rainGardenGates)
        ? [...s.flags.rainGardenGates]
        : [1,1,1];
}

export function getPorts(index,rotation) {
    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index > 2 ||
        !Number.isInteger(rotation) ||
        rotation < 0 ||
        rotation > 3
    ) return null;

    return basePorts[index].map(
        port => (port + rotation) % 4
    );
}

export function traceFlow(values) {
    if (!validGates(values)) {
        return {
            connected:false,
            reached:0,
            reason:"invalid"
        };
    }

    const required = [
        [3,2],
        [0,1],
        [3,0]
    ];

    let reached = 0;

    for (let i=0;i<3;i++) {
        const ports = getPorts(i,values[i]);

        const matches = required[i].every(
            port => ports.includes(port)
        );

        if (!matches) {
            return {
                connected:false,
                reached,
                reason:`gate-${i+1}`
            };
        }

        reached++;
    }

    return {
        connected:true,
        reached:3,
        reason:"complete"
    };
}

export function canOperate(s) {
    return s.currentScene === "rain_garden" &&
        s.flags.floodgateOpened === true &&
        !s.flags.rainGardenRestored;
}

export function turnGate(s,index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index > 2
    ) return false;

    const values = getGates(s);

    values[index] = (values[index]+1)%4;

    s.flags.rainGardenGates = values;

    return true;
}

export function resetGates(s) {
    if (!canOperate(s)) return false;

    s.flags.rainGardenGates = [1,1,1];

    return true;
}

export function restoreRainGarden(s) {
    if (
        !canOperate(s) ||
        !traceFlow(getGates(s)).connected
    ) return false;

    s.flags.rainGardenRestored = true;

    if (!s.solvedPuzzles.includes(RAIN_GARDEN_ID)) {
        s.solvedPuzzles.push(RAIN_GARDEN_ID);
    }

    return true;
}

export function getRainGardenHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "forgotten_floodgate" &&
        s.flags.floodgateOpened &&
        !s.flags.rainGardenRestored
    ) {
        return hint(
            "exp-rain-path",
            "수문을 지나 물길이 이어진다.",
            "열린 수문 너머를 살펴보자.",
            "비의 정원으로 이동하자."
        );
    }

    if (s.currentScene !== "rain_garden") {
        return null;
    }

    if (s.flags.rainGardenRestored) {
        return hint(
            "exp-rain-complete",
            "정원의 물길이 다시 이어졌다.",
            "물소리 너머로 오래된 시계가 보인다.",
            "달빛 시계의 방으로 이어지는 길을 조사하자."
        );
    }

    if (!s.discoveredClues.includes("rain_garden_record")) {
        return hint(
            "exp-rain-record",
            "정원사가 남긴 물길의 기록이 있다.",
            "정원 왼쪽의 석판을 살펴보자.",
            "비의 정원에 관한 기록을 읽자."
        );
    }

    const flow = traceFlow(getGates(s));

    if (flow.connected) {
        return hint(
            "exp-rain-ready",
            "모든 수로가 연결되었다.",
            "빗물이 마지막 정원까지 도달할 수 있다.",
            "물길 복원 버튼을 누르자."
        );
    }

    return hint(
        "exp-rain-flow",
        "물은 연결된 수로를 따라 흐른다.",
        "각 수로의 입구와 출구 방향을 확인하자.",
        "첫째는 서-남, 둘째는 북-동, 셋째는 서-북으로 연결하자."
    );
}