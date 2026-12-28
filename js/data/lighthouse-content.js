import "./village-content.js";

import { scenes } from "./scenes.js";

export function registerLighthouseContent() {
    const square = scenes.village_02;

    const addedIds = [
        "lighthouse_symbol_device",
        "lighthouse_device_solved",
        "to_lighthouse"
    ];

    square.hotspots = square.hotspots.filter(
        hotspot => !addedIds.includes(hotspot.id)
    );

    square.hotspots.push(
        {
            id: "lighthouse_symbol_device",
            type: "symbol-puzzle",
            puzzle: "village_lighthouse_gate",
            label: "오래된 문양 장치",

            x: 73,
            y: 40,
            width: 23,
            height: 30,

            conditions: {
                flags: {
                    lighthouseUnlocked: false
                }
            }
        },
        {
            id: "lighthouse_device_solved",
            type: "inspect",
            label: "작동 중인 장치",

            message:
                "문양 사이로 은은한 빛이 흐르고 있다.",

            x: 73,
            y: 40,
            width: 23,
            height: 30,

            conditions: {
                flags: {
                    lighthouseUnlocked: true
                }
            }
        },
        {
            id: "to_lighthouse",
            type: "move",
            target: "lighthouse_01",
            label: "등대로 이어지는 길",
            direction: "right",

            x: 73,
            y: 5,
            width: 23,
            height: 30,

            conditions: {
                flags: {
                    lighthouseUnlocked: true
                }
            }
        }
    );

    scenes.lighthouse_01 = {
        id: "lighthouse_01",
        region: "lighthouse",
        name: "해안의 오래된 등대",

        background:
            "./assets/backgrounds/lighthouse/lighthouse_01.webp",

        placeholder: "lighthouse",

        description:
            "절벽 끝에 오래된 등대가 서 있다. 오랫동안 관리되지 않은 듯하지만 구조물은 여전히 견고하다.",

        hotspots: [
            {
                id: "enter_lighthouse",
                type: "move",
                target: "lighthouse_02",
                label: "등대 입구",
                direction: "forward",

                x: 35,
                y: 30,
                width: 30,
                height: 45
            },
            {
                id: "inspect_lighthouse_sea",
                type: "inspect",
                label: "수평선",

                message:
                    "아무리 멀리 바라보아도 다른 섬이나 배는 보이지 않는다.",

                x: 70,
                y: 20,
                width: 28,
                height: 45
            },
            {
                id: "back_to_square",
                type: "move",
                target: "village_02",
                label: "마을 광장으로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    scenes.lighthouse_02 = {
        id: "lighthouse_02",
        region: "lighthouse",
        name: "등대 내부",

        background:
            "./assets/backgrounds/lighthouse/lighthouse_02.webp",

        placeholder: "lighthouse-interior",

        description:
            "오래된 나선형 계단이 위층으로 이어진다. 바람이 통하는 소리가 희미하게 들린다.",

        hotspots: [
            {
                id: "climb_lighthouse",
                type: "move",
                target: "lighthouse_03",
                label: "계단을 올라간다",
                direction: "forward",

                x: 30,
                y: 10,
                width: 40,
                height: 60
            },
            {
                id: "inspect_lighthouse_wall",
                type: "inspect",
                label: "등대 벽면",

                message:
                    "벽면에 일정한 간격으로 작은 표시들이 새겨져 있다.",

                x: 3,
                y: 20,
                width: 23,
                height: 50
            },
            {
                id: "leave_lighthouse",
                type: "move",
                target: "lighthouse_01",
                label: "등대 밖으로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    scenes.lighthouse_03 = {
        id: "lighthouse_03",
        region: "lighthouse",
        name: "등대 전망실",

        background:
            "./assets/backgrounds/lighthouse/lighthouse_03.webp",

        backgroundNight:
            "./assets/backgrounds/lighthouse/lighthouse_03_night.webp",

        placeholder: "lighthouse-top",

        description:
            "섬의 해안이 한눈에 내려다보인다. 중앙에는 오래된 광학 장치가 남아 있다.",

        hotspots: [
            {
                id: "inspect_lighthouse_lens",
                type: "inspect",
                label: "등대의 광학 장치",

                message:
                    "여러 개의 렌즈와 반사 장치가 연결되어 있다. 아직 작동하지 않는다.",

                x: 30,
                y: 20,
                width: 40,
                height: 55
            },
            {
                id: "inspect_day_horizon",
                type: "inspect",
                label: "바다 전망",

                message:
                    "햇빛이 바다 표면에서 반짝인다.",

                x: 72,
                y: 15,
                width: 25,
                height: 55,

                conditions: {
                    environment: {
                        timeOfDay: "day"
                    }
                }
            },
            {
                id: "inspect_night_horizon",
                type: "inspect",
                label: "어두운 수평선",

                message:
                    "멀리 떨어진 절벽에서 희미한 빛이 깜빡이는 것 같다.",

                x: 72,
                y: 15,
                width: 25,
                height: 55,

                conditions: {
                    environment: {
                        timeOfDay: "night"
                    }
                }
            },
            {
                id: "down_lighthouse",
                type: "move",
                target: "lighthouse_02",
                label: "계단 아래로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };
}

registerLighthouseContent();