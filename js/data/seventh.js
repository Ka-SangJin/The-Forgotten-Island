import {
    scenes
} from "./scenes.js";

import {
    clues
} from "./clues.js";

export function registerSeventh() {
    const garden = scenes.garden_02;

    const box = {
        x: 4,
        y: 75,
        width: 25,
        height: 21
    };

    const paths = [
        {
            ...box,

            id: "seventh_high",

            type: "inspect",

            label: "물속의 그림자",

            message:
                "기둥은 여섯인데 물에 비친 그림자는 일곱이다.",

            conditions: {
                environment: {
                    tide: "high"
                }
            }
        },

        {
            ...box,

            id: "seventh_trace",

            type: "inspect",

            label: "별 모양의 흔적",

            message:
                "여섯 개의 점이 반원을 이루고 있다.",

            conditions: {
                environment: {
                    tide: "low"
                },

                flags: {
                    seventhFound: false
                }
            }
        },

        {
            ...box,

            id: "to_seventh",

            type: "move",

            target: "garden_seventh",

            direction: "left",

            label: "일곱 번째 기둥으로",

            conditions: {
                environment: {
                    tide: "low"
                },

                flags: {
                    seventhFound: true
                }
            }
        }
    ];

    garden.hotspots = garden.hotspots.filter(
        hotspot =>
            !paths.some(
                path => path.id === hotspot.id
            )
    );

    garden.hotspots.push(...paths);

    clues.seventh_letter = {
        id: "seventh_letter",

        title: "돌 틈에 남긴 편지",

        region: "garden",

        location: "일곱 번째 기둥",

        category: "record",

        content: [
            "오늘도 아이는 기둥 여섯을 세고는",
            "내게 하나가 모자란다고 했다.",
            "",
            "나는 아이의 손을 잡고",
            "물이 빠질 때까지 기다렸다.",
            "",
            "일곱 번째 기둥에 다다르자",
            "아이는 유리 씨앗을 묻었다.",
            "",
            "여기에 두면 다시 찾아올 수 있을 거라고.",
            "",
            "────────────────",
            "",
            "편지를 뒤집었다.",
            "",
            "뒷면에는 내 어린 시절의 서명이 있었다."
        ].join("\n")
    };

    scenes.garden_seventh = {
        id: "garden_seventh",

        region: "garden",

        name: "일곱 번째 기둥",

        background:
            "./assets/backgrounds/garden/seventh.webp",

        placeholder: "garden-pillars",

        description:
            "낮은 물결 사이로 길이 이어진다. 기둥에 새긴 키 표시가 내 어깨에서 끝난다.",

        hotspots: [
            {
                id: "read_seventh_letter",

                type: "clue",

                clue: "seventh_letter",

                label: "접힌 편지",

                x: 48,
                y: 42,
                width: 10,
                height: 14
            },

            {
                id: "collect_glass_seed",

                type: "collect",

                item: "glass_seed",

                label: "뿌리 사이의 빛",

                x: 51,
                y: 60,
                width: 11,
                height: 15,

                conditions: {
                    flags: {
                        collected_collect_glass_seed: false
                    }
                }
            },

            {
                id: "return_six",

                type: "move",

                target: "garden_02",

                direction: "back",

                label: "정원으로",

                x: 36,
                y: 81,
                width: 28,
                height: 18
            }
        ]
    };
}
