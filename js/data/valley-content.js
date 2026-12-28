import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/";

export function bridgeBackground(s) {
    return root + (
        s.flags.mistBridgeRestored
            ? "valley/mist_bridge_restored.webp"
            : "valley/mist_bridge_broken.webp"
    );
}

export function greenhouseBackground(s, interior = false) {
    if (interior) {
        return root + (
            s.flags.greenhouseBloomed
                ? "greenhouse/greenhouse_bloomed.webp"
                : "greenhouse/greenhouse_interior.webp"
        );
    }

    return root + (
        s.flags.greenhouseBloomed
            ? "greenhouse/mist_greenhouse_bloom.webp"
            : "greenhouse/mist_greenhouse.webp"
    );
}

function move(id, target, label, direction, x, y, width, height, conditions) {
    return {
        id,
        type: "move",
        target,
        label,
        direction,
        x,
        y,
        width,
        height,
        ...(conditions ? { conditions } : {})
    };
}

function inspect(id, label, message, x, y, width, height, conditions) {
    return {
        id,
        type: "inspect",
        label,
        message,
        x,
        y,
        width,
        height,
        ...(conditions ? { conditions } : {})
    };
}

export function registerValley(scenes) {
    const forest = scenes.forest_03;

    if (!forest) {
        throw Error("Forest path missing");
    }

    if (forest.hotspots.some(h => h.id === "enter_mist_valley")) {
        return;
    }

    forest.hotspots.push(
        move(
            "enter_mist_valley",
            "mist_bridge",
            "안개가 흐르는 오솔길",
            "right",
            74, 25, 24, 47
        )
    );

    scenes.mist_bridge = {
        id: "mist_bridge",

        region: "forest",

        name: "안개 계곡",

        placeholder: "forest",

        get background() {
            return bridgeBackground(gameState);
        },

        get description() {
            return gameState.flags.mistBridgeRestored
                ? "계곡을 가로지르는 다리가 다시 이어졌다. 안개 너머로 유리 지붕이 보인다."
                : "깊은 계곡 위로 끊어진 다리가 놓여 있다. 반대편에서 희미한 빛이 새어 나온다.";
        },

        hotspots: [
            inspect(
                "mist_bridge_mechanism",
                "다리의 오래된 장치",
                "돌로 만들어진 장치에 희미한 문양이 남아 있다.",
                8, 44, 22, 29,
                { flags: { mistBridgeRestored: false } }
            ),

            inspect(
                "mist_bridge_gap",
                "끊어진 다리",
                "건너편까지 거리가 너무 멀다. 다리를 복구할 방법을 찾아야 한다.",
                33, 23, 35, 49,
                { flags: { mistBridgeRestored: false } }
            ),

            move(
                "cross_mist_bridge",
                "mist_greenhouse",
                "다리 건너편으로",
                "forward",
                33, 23, 35, 49,
                { flags: { mistBridgeRestored: true } }
            ),

            move(
                "leave_mist_valley",
                "forest_03",
                "숲속 돌길로",
                "back",
                37, 82, 26, 17
            )
        ]
    };

    scenes.mist_greenhouse = {
        id: "mist_greenhouse",

        region: "forest",

        name: "안개 속 온실",

        placeholder: "forest",

        get background() {
            return greenhouseBackground(gameState);
        },

        get description() {
            return gameState.flags.greenhouseBloomed
                ? "온실의 유리 너머로 따뜻한 빛이 흘러나온다."
                : "오래된 유리 온실이 안개에 둘러싸여 있다. 내부에는 아직 살아 있는 식물이 있는 것 같다.";
        },

        hotspots: [
            move(
                "enter_greenhouse",
                "greenhouse_interior",
                "온실 내부로",
                "forward",
                32, 20, 36, 58
            ),

            inspect(
                "inspect_greenhouse_glass",
                "오래된 유리창",
                "유리 표면에 작은 물방울이 맺혀 있다.",
                5, 20, 22, 49
            ),

            move(
                "leave_greenhouse_exterior",
                "mist_bridge",
                "계곡의 다리로",
                "back",
                37, 82, 26, 17
            )
        ]
    };

    scenes.greenhouse_interior = {
        id: "greenhouse_interior",

        region: "forest",

        name: "잊혀진 온실",

        placeholder: "forest",

        get background() {
            return greenhouseBackground(gameState, true);
        },

        get description() {
            return gameState.flags.greenhouseBloomed
                ? "물길을 따라 생기가 돌아왔다. 황금빛 꽃이 조용히 피어 있다."
                : "온실 한가운데 작은 식물이 자라고 있다. 오래된 급수 장치는 멈춰 있다.";
        },

        hotspots: [
            inspect(
                "greenhouse_irrigation",
                "급수 조절 장치",
                "세 개의 급수 밸브가 서로 다른 물길과 연결되어 있다.",
                72, 25, 26, 47,
                { flags: { greenhouseBloomed: false } }
            ),

            inspect(
                "greenhouse_plant",
                "황금빛 식물",
                "아직 꽃이 피지 않았다. 적절한 양의 물이 필요한 것 같다.",
                33, 24, 34, 46,
                { flags: { greenhouseBloomed: false } }
            ),

            {
                id: "collect_golden_seed",
                type: "collect",
                item: "golden_seed",
                label: "황금 씨앗",
                x: 33,
                y: 24,
                width: 34,
                height: 46,

                conditions: {
                    flags: {
                        greenhouseBloomed: true,
                        collected_collect_golden_seed: false
                    }
                }
            },

            inspect(
                "greenhouse_table",
                "온실의 작업대",
                "오래된 정원사가 사용했던 흔적이 남아 있다.",
                3, 37, 25, 37
            ),

            move(
                "leave_greenhouse_interior",
                "mist_greenhouse",
                "온실 밖으로",
                "back",
                37, 82, 26, 17
            )
        ]
    };
}