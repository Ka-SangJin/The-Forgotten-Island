import {
    scenes
} from "./scenes.js";

import {
    clues
} from "./clues.js";

export function registerPier() {
    registerPierBase();

    const boat =
        scenes.pier_01.hotspots.find(
            hotspot =>
                hotspot.id === "inspect_boat_seven"
        );

    if (!boat) {
        throw Error("Boat hotspot missing");
    }

    Object.assign(boat, {
        type: "move",

        target: "boat_07",

        direction: "right",

        label: "일곱 번째 배에 오르기"
    });

    delete boat.message;

    clues.boat_log = {
        id: "boat_log",

        region: "pier",

        category: "record",

        location: "일곱 번째 배",

        title: "마지막 항해일지",

        content:
            "서쪽을 향하던 배를 오른쪽으로 45도 돌렸다.\n그때 등대는 새 뱃머리 방향에서 왼쪽으로 90도에 있었다."
    };

    scenes.boat_07 = {
        id: "boat_07",

        region: "pier",

        name: "일곱 번째 배",

        background:
            "./assets/backgrounds/pier/boat_07.webp",

        placeholder: "beach",

        description:
            "노를 쥐던 자리에 아직 온기가 남아 있다. 나침반에는 바늘이 두 개다.",

        hotspots: [
            {
                id: "read_boat_log",

                type: "clue",

                clue: "boat_log",

                label: "항해일지",

                x: 21,
                y: 61,
                width: 19,
                height: 18
            },

            {
                id: "boat_dial",

                type: "inspect",

                label: "항해 나침반",

                message: "바늘이 두 개다.",

                x: 40.5,
                y: 54,
                width: 19,
                height: 32
            },

            {
                id: "boat_back",

                type: "move",

                target: "pier_01",

                direction: "back",

                label: "부두로",

                x: 36,
                y: 87,
                width: 28,
                height: 13
            }
        ]
    };
}

function registerPierBase() {
    const cliff = scenes.beach_03;

    const door = {
        x: 3,
        y: 26,
        width: 23,
        height: 43
    };

    cliff.hotspots = cliff.hotspots.filter(
        hotspot =>
            ![
                "pier_lock",
                "to_pier"
            ].includes(hotspot.id)
    );

    cliff.hotspots.push(
        {
            ...door,

            id: "pier_lock",

            type: "inspect",

            label: "7번 철문",

            message:
                "왜가리와 숫자 7이 새겨진 자물쇠다.",

            conditions: {
                flags: {
                    pierOpened: false
                }
            }
        },

        {
            ...door,

            id: "to_pier",

            type: "move",

            target: "pier_01",

            direction: "left",

            label: "잊혀진 선착장",

            conditions: {
                flags: {
                    pierOpened: true
                }
            }
        }
    );

    clues.pier_manifest = {
        id: "pier_manifest",

        region: "pier",

        location: "잊혀진 선착장",

        category: "record",

        title: "마지막 출항 명부",

        content: [
            "마지막 출항일.",
            "",
            "배 여섯 척에 마을 사람들을 나누어 태웠다.",
            "일곱 번째 배는 빈 채로 남겨 두었다.",
            "",
            "그 아이가 돌아오면",
            "제 손으로 밧줄을 풀 수 있도록.",
            "",
            "────────────────",
            "",
            "명부 끝에 어린아이의 글씨로 왜가리 한 마리가 그려져 있다.",
            "",
            "나는 지금도 새를 그릴 때면",
            "저렇게 왼쪽 날개부터 그린다."
        ].join("\n")
    };

    scenes.pier_01 = {
        id: "pier_01",

        region: "pier",

        name: "잊혀진 선착장",

        background:
            "./assets/backgrounds/pier/pier_01.webp",

        placeholder: "beach",

        description:
            "바람이 멎었다. 빈 배 한 척이 부두에 부딪히는 소리만 들린다.",

        hotspots: [
            {
                id: "read_pier_manifest",

                type: "clue",

                clue: "pier_manifest",

                label: "출항 명부",

                x: 23,
                y: 68,
                width: 17,
                height: 15
            },

            {
                id: "inspect_boat_seven",

                type: "inspect",

                label: "일곱 번째 배",

                message:
                    "밧줄은 단단히 매여 있다. 노를 쥐던 자리만 아직 따뜻하다.",

                x: 62,
                y: 48,
                width: 32,
                height: 37
            },

            {
                id: "pier_return",

                type: "move",

                target: "beach_03",

                direction: "back",

                label: "해안 절벽으로",

                x: 41,
                y: 81,
                width: 20,
                height: 18
            }
        ]
    };
}
