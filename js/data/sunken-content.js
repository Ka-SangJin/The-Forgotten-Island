import "./altar-content.js";

import { scenes } from "./scenes.js";
import { clues } from "./clues.js";
import { symbolPuzzles } from "./symbol-puzzles.js";

export function registerSunkenContent() {
    clues.sunken_seal_record = {
        id: "sunken_seal_record",
        title: "심층 신전의 봉인",
        region: "sunken-temple",
        location: "가라앉은 신전 입구",
        category: "mechanism",

        content: [
            "태양이 잠들고 바다가 물러날 때",
            "섬의 가장 깊은 문이 깨어난다.",
            "",
            "파도는 길을 열고",
            "달은 기억을 비추며",
            "별은 방향을 알려주고",
            "태양은 새로운 시작을 알린다.",
            "",
            "그 순서대로 봉인을 해제하라."
        ].join("\n")
    };

    clues.sunken_departure_record = {
        id: "sunken_departure_record",
        title: "마지막 결정",
        region: "sunken-temple",
        location: "고대 회랑",
        category: "record",

        content: [
            "10월 17일.",
            "",
            "우리는 섬을 떠나기로 결정했다.",
            "",
            "수호자는 우리를 가두지 않았다.",
            "오히려 우리를 지키고 있었다.",
            "",
            "하지만 균형을 유지하기 위해서는",
            "누군가 마지막 장치를 작동시켜야 한다.",
            "",
            "그 사람의 이름은 기록하지 않기로 했다."
        ].join("\n")
    };

    clues.sunken_core_record = {
        id: "sunken_core_record",
        title: "잊혀진 이름",
        region: "sunken-temple",
        location: "섬의 중심부",
        category: "record",

        content: [
            "이 장치를 작동시키는 사람은",
            "섬에 관한 기억을 잃게 된다.",
            "",
            "그러나 기억이 사라지는 것은",
            "존재가 사라지는 것과 다르다.",
            "",
            "정원은 기억을 보존하고",
            "등대는 돌아올 길을 비추며",
            "수호자는 균형을 유지한다.",
            "",
            "나는 이 문장을 읽으며",
            "이상할 만큼 익숙한 느낌을 받았다."
        ].join("\n")
    };

    symbolPuzzles.sunken_seal = {
        id: "sunken_seal",

        title: "심층 신전의 봉인",

        description:
            "오래된 비문에 기록된 순서대로 봉인을 해제해야 한다.",

        availableSymbols: [
            "sun",
            "moon",
            "wave",
            "star"
        ],

        answer: [
            "wave",
            "moon",
            "star",
            "sun"
        ],

        successMessage:
            "돌문 너머에서 깊은 진동이 느껴진다. 오랫동안 닫혀 있던 신전이 열렸다.",

        failureMessage:
            "봉인의 빛이 천천히 사라진다.",

        solvedMessage:
            "신전의 봉인은 이미 해제되어 있다.",

        effects: {
            flags: {
                sunkenSealOpened: true
            }
        }
    };

    const garden = scenes.garden_02;

    const gardenIds = [
        "sunken_path_locked",
        "sunken_path_high",
        "to_sunken_temple"
    ];

    garden.hotspots = garden.hotspots.filter(
        hotspot => !gardenIds.includes(hotspot.id)
    );

    garden.hotspots.push(
        {
            id: "sunken_path_locked",
            type: "inspect",

            label: "정원 뒤편의 통로",

            message:
                "오래된 통로가 봉인되어 있다. 정원의 기억을 먼저 깨워야 할 것 같다.",

            x: 36,
            y: 3,
            width: 28,
            height: 19,

            conditions: {
                flags: {
                    gardenMemoryUnlocked: false
                }
            }
        },
        {
            id: "sunken_path_high",
            type: "inspect",

            label: "물에 잠긴 신전 통로",

            message:
                "정원 뒤편의 통로가 바닷물에 잠겨 있다.",

            x: 36,
            y: 3,
            width: 28,
            height: 19,

            conditions: {
                flags: {
                    gardenMemoryUnlocked: true
                },

                environment: {
                    tide: "high"
                }
            }
        },
        {
            id: "to_sunken_temple",
            type: "move",

            target: "sunken_01",
            direction: "forward",

            label: "가라앉은 신전으로",

            x: 36,
            y: 3,
            width: 28,
            height: 19,

            conditions: {
                flags: {
                    gardenMemoryUnlocked: true,
                    tideRelicsAcquired: true
                },

                environment: {
                    tide: "low"
                }
            }
        }
    );

    const cave = scenes.cave_02;

    cave.hotspots = cave.hotspots.filter(
        hotspot =>
            hotspot.id !== "to_sunken_shortcut"
    );

    cave.hotspots.push({
        id: "to_sunken_shortcut",

        type: "move",
        target: "sunken_02",

        direction: "right",

        label: "신전으로 이어지는 통로",

        x: 76,
        y: 72,
        width: 22,
        height: 24,

        conditions: {
            flags: {
                sunkenShortcutOpened: true
            }
        }
    });

    scenes.sunken_01 = {
        id: "sunken_01",

        region: "sunken-temple",
        name: "가라앉은 신전 입구",

        background:
            "./assets/backgrounds/sunken-temple/sunken_01.webp",

        placeholder: "sunken-entrance",

        description:
            "바다가 물러난 자리에서 거대한 석조 신전이 모습을 드러냈다. 이곳의 공기는 다른 장소보다 차갑고 고요하다.",

        hotspots: [
            {
                id: "read_sunken_seal_record",

                type: "clue",
                clue: "sunken_seal_record",

                label: "입구에 새겨진 비문",

                x: 3,
                y: 20,
                width: 25,
                height: 48
            },
            {
                id: "sunken_seal_day",

                type: "inspect",

                label: "잠들어 있는 봉인",

                message:
                    "봉인에 달의 문양이 새겨져 있다. 밤에 다시 찾아와야 할 것 같다.",

                x: 32,
                y: 20,
                width: 36,
                height: 50,

                conditions: {
                    flags: {
                        sunkenSealOpened: false
                    },

                    environment: {
                        timeOfDay: "day"
                    }
                }
            },
            {
                id: "sunken_seal_high",

                type: "inspect",

                label: "물에 잠긴 봉인",

                message:
                    "바닷물이 장치 아래까지 차올라 있다.",

                x: 32,
                y: 20,
                width: 36,
                height: 50,

                conditions: {
                    flags: {
                        sunkenSealOpened: false
                    },

                    environment: {
                        timeOfDay: "night",
                        tide: "high"
                    }
                }
            },
            {
                id: "sunken_seal_device",

                type: "symbol-puzzle",
                puzzle: "sunken_seal",

                label: "심층 신전의 봉인",

                x: 32,
                y: 20,
                width: 36,
                height: 50,

                conditions: {
                    flags: {
                        sunkenSealOpened: false
                    },

                    environment: {
                        timeOfDay: "night",
                        tide: "low"
                    }
                }
            },
            {
                id: "enter_sunken_temple",

                type: "move",
                target: "sunken_02",

                direction: "forward",

                label: "신전 내부로",

                x: 32,
                y: 20,
                width: 36,
                height: 50,

                conditions: {
                    flags: {
                        sunkenSealOpened: true
                    }
                }
            },
            {
                id: "inspect_sunken_wall",

                type: "inspect",

                label: "오래된 석벽",

                message:
                    "오랫동안 물에 잠겨 있었던 흔적이 남아 있다.",

                x: 73,
                y: 20,
                width: 24,
                height: 48
            },
            {
                id: "back_to_garden",

                type: "move",
                target: "garden_02",

                direction: "back",

                label: "달의 정원으로",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    scenes.sunken_02 = {
        id: "sunken_02",

        region: "sunken-temple",
        name: "고대 회랑",

        background:
            "./assets/backgrounds/sunken-temple/sunken_02.webp",

        placeholder: "sunken-hall",

        description:
            "오래된 기둥들이 어둠 속으로 이어져 있다. 바깥의 파도 소리는 더 이상 들리지 않는다.",

        hotspots: [
            {
                id: "read_departure_record",

                type: "clue",
                clue: "sunken_departure_record",

                label: "벽에 남겨진 기록",

                x: 3,
                y: 18,
                width: 25,
                height: 52
            },
            {
                id: "to_sunken_core",

                type: "move",
                target: "sunken_core",

                direction: "forward",

                label: "회랑 끝으로",

                x: 33,
                y: 15,
                width: 34,
                height: 52
            },
            {
                id: "open_sunken_shortcut",

                type: "flag-action",

                label: "측면 통로의 잠금장치",

                message:
                    "오래된 잠금장치가 풀렸다. 수정 동굴로 이어지는 통로가 열렸다.",

                effects: {
                    flags: {
                        sunkenShortcutOpened: true
                    }
                },

                x: 73,
                y: 20,
                width: 24,
                height: 50,

                conditions: {
                    flags: {
                        sunkenShortcutOpened: false
                    }
                }
            },
            {
                id: "to_cave_shortcut",

                type: "move",
                target: "cave_02",

                direction: "right",

                label: "수정 동굴로",

                x: 73,
                y: 20,
                width: 24,
                height: 50,

                conditions: {
                    flags: {
                        sunkenShortcutOpened: true
                    }
                }
            },
            {
                id: "back_to_sunken_entrance",

                type: "move",
                target: "sunken_01",

                direction: "back",

                label: "신전 입구로",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    scenes.sunken_core = {
        id: "sunken_core",

        region: "sunken-temple",
        name: "섬의 중심부",

        background:
            "./assets/backgrounds/sunken-temple/sunken_core.webp",

        placeholder: "sunken-core",

        description:
            "거대한 석조 장치가 희미한 빛을 내고 있다. 처음 보는 장소인데도 오래전에 이곳에 있었던 것 같은 느낌이 든다.",

        hotspots: [
            {
                id: "read_sunken_core_record",

                type: "clue",
                clue: "sunken_core_record",

                label: "중심부의 기록",

                x: 3,
                y: 20,
                width: 25,
                height: 50
            },
            {
                id: "inspect_final_device",

                type: "inspect",

                label: "섬의 중심 장치",

                message:
                    "네 종류의 유물에 대응하는 문양이 새겨져 있다. 모든 것이 이곳으로 연결되어 있었던 것 같다.",

                x: 30,
                y: 15,
                width: 40,
                height: 55
            },
            {
                id: "inspect_core_energy",

                type: "inspect",

                label: "흐르는 빛",

                message:
                    "아주 느린 간격으로 빛이 밝아졌다가 어두워진다.",

                x: 73,
                y: 20,
                width: 24,
                height: 50
            },
            {
                id: "back_to_sunken_hall",

                type: "move",
                target: "sunken_02",

                direction: "back",

                label: "고대 회랑으로",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };
}

registerSunkenContent();