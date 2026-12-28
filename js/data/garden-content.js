import "./cave-content.js";

import { scenes } from "./scenes.js";
import { inspections } from "./inspections.js";
import { clues } from "./clues.js";
import { symbolPuzzles } from "./symbol-puzzles.js";

export function registerGardenContent() {
    clues.coastal_inscription = {
        id: "coastal_inscription",

        title: "물 아래에 숨겨진 비문",

        region: "beach",
        location: "해안의 돌계단",
        category: "record",

        content: [
            "바다가 물러났을 때",
            "오래된 길이 모습을 드러낸다.",
            "",
            "이 길은 달의 정원으로 이어진다.",
            "",
            "정원은 밤에만 기억을 드러낸다.",
            "그러나 기억을 여는 것은",
            "달빛만이 아니다."
        ].join("\n")
    };

    clues.garden_history = {
        id: "garden_history",

        title: "정원을 만든 사람들",

        region: "garden",
        location: "달의 정원 입구",
        category: "record",

        content: [
            "우리는 이곳에 여섯 개의 기둥을 세웠다.",
            "",
            "기둥은 시간을 기록하기 위한 것이 아니다.",
            "섬이 잊지 않도록 하기 위한 것이다.",
            "",
            "언젠가 우리가 모두 떠난 뒤에도",
            "정원은 우리의 기억을 간직할 것이다."
        ].join("\n")
    };

    clues.garden_moon_symbols = {
        id: "garden_moon_symbols",

        title: "달빛이 기억하는 순서",

        region: "garden",
        location: "여섯 기둥의 정원",
        category: "symbol",

        content: [
            "달빛이 기둥 사이를 비추자",
            "바닥에 여섯 개의 문양이 나타났다.",
            "",
            "별 → 달 → 파도",
            "태양 → 달 → 별",
            "",
            "여섯 개의 문양이",
            "하나의 기억을 이루고 있다."
        ].join("\n")
    };

    clues.garden_memory = {
        id: "garden_memory",

        title: "아직 오지 않은 방문자",

        region: "garden",
        location: "여섯 기둥의 정원",
        category: "record",

        content: [
            "10월 17일.",
            "",
            "언젠가 한 사람이 해변에서 눈을 뜰 것이다.",
            "",
            "그 사람은 자신이 왜 이곳에 왔는지",
            "기억하지 못할 것이다.",
            "",
            "우리는 그 사람이 수호자를 발견하고",
            "이곳까지 도달하기를 기다린다.",
            "",
            "이 기록은 내가 도착하기 전에",
            "작성된 것처럼 보인다."
        ].join("\n")
    };

    symbolPuzzles.garden_memory_device = {
        id: "garden_memory_device",

        title: "기억의 장치",

        description:
            "여섯 기둥에 남겨진 기억을 올바른 순서대로 연결해야 한다.",

        availableSymbols: [
            "sun",
            "moon",
            "wave",
            "star"
        ],

        answer: [
            "star",
            "moon",
            "wave",
            "sun",
            "moon",
            "star"
        ],

        successMessage:
            "여섯 기둥에서 은은한 빛이 피어난다. 중앙의 장치가 열렸다.",

        failureMessage:
            "기둥의 빛이 천천히 사라진다.",

        solvedMessage:
            "정원의 기억이 깨어나 있다.",

        effects: {
            flags: {
                gardenMemoryUnlocked: true
            }
        }
    };

    const stairs = inspections.stairs_detail;

    stairs.hotspots = stairs.hotspots.filter(
        hotspot => ![
            "read_coastal_inscription"
        ].includes(hotspot.id)
    );

    stairs.hotspots.push({
        id: "read_coastal_inscription",

        type: "clue",
        clue: "coastal_inscription",

        label: "계단 옆에 새겨진 비문",

        x: 3,
        y: 20,
        width: 20,
        height: 50,

        conditions: {
            environment: {
                tide: "low"
            }
        }
    });

    const beach = scenes.beach_03;

    beach.hotspots = beach.hotspots.filter(
        hotspot => ![
            "coastal_path_locked",
            "to_garden_coast"
        ].includes(hotspot.id)
    );

    beach.hotspots.push(
        {
            id: "coastal_path_locked",

            type: "inspect",

            label: "절벽 아래의 통로",

            message:
                "바닷물이 통로를 완전히 막고 있다.",

            x: 75,
            y: 25,
            width: 23,
            height: 45,

            conditions: {
                environment: {
                    tide: "high"
                }
            }
        },
        {
            id: "to_garden_coast",

            type: "move",
            target: "garden_01",

            label: "드러난 해안 통로",
            direction: "right",

            x: 75,
            y: 25,
            width: 23,
            height: 45,

            conditions: {
                environment: {
                    tide: "low"
                },

                flags: {
                    tideRelicsAcquired: true
                }
            }
        }
    );

    const square = scenes.village_02;

    square.hotspots = square.hotspots.filter(
        hotspot => ![
            "garden_shortcut_locked",
            "to_garden_shortcut"
        ].includes(hotspot.id)
    );

    square.hotspots.push(
        {
            id: "garden_shortcut_locked",

            type: "inspect",

            label: "닫힌 정원 통로",

            message:
                "통로 반대편에서 잠겨 있는 것 같다.",

            x: 3,
            y: 68,
            width: 25,
            height: 25,

            conditions: {
                flags: {
                    gardenShortcutOpened: false
                }
            }
        },
        {
            id: "to_garden_shortcut",

            type: "move",
            target: "garden_01",

            label: "달의 정원으로",
            direction: "left",

            x: 3,
            y: 68,
            width: 25,
            height: 25,

            conditions: {
                flags: {
                    gardenShortcutOpened: true
                }
            }
        }
    );

    scenes.garden_01 = {
        id: "garden_01",

        region: "garden",
        name: "달의 정원 입구",

        background:
            "./assets/backgrounds/garden/garden_01.webp",

        placeholder: "garden-entrance",

        description:
            "오래된 석조 구조물 사이로 꽃과 덩굴이 자라 있다. 오랫동안 버려진 장소라고 믿기 어려울 만큼 아름답다.",

        hotspots: [
            {
                id: "read_garden_history",

                type: "clue",
                clue: "garden_history",

                label: "정원 입구의 비문",

                x: 3,
                y: 20,
                width: 25,
                height: 45
            },
            {
                id: "to_garden_pillars",

                type: "move",
                target: "garden_02",

                label: "정원 안쪽으로",
                direction: "forward",

                x: 35,
                y: 15,
                width: 30,
                height: 50
            },
            {
                id: "open_garden_shortcut",

                type: "flag-action",

                label: "오래된 통로의 잠금장치",

                message:
                    "잠금장치를 열었다. 마을로 이어지는 통로가 개방되었다.",

                effects: {
                    flags: {
                        gardenShortcutOpened: true
                    }
                },

                x: 72,
                y: 20,
                width: 25,
                height: 45,

                conditions: {
                    flags: {
                        gardenShortcutOpened: false
                    }
                }
            },
            {
                id: "to_village_shortcut",

                type: "move",
                target: "village_02",

                label: "마을로 이어지는 통로",
                direction: "right",

                x: 72,
                y: 20,
                width: 25,
                height: 45,

                conditions: {
                    flags: {
                        gardenShortcutOpened: true
                    }
                }
            },
            {
                id: "back_to_coast",

                type: "move",
                target: "beach_03",

                label: "해안 절벽으로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16,

                conditions: {
                    environment: {
                        tide: "low"
                    }
                }
            },
            {
                id: "coast_submerged",

                type: "inspect",

                label: "물에 잠긴 해안 통로",

                message:
                    "해안 통로가 물에 잠겨 있다. 마을로 이어지는 통로를 이용해야 한다.",

                x: 40,
                y: 82,
                width: 20,
                height: 16,

                conditions: {
                    environment: {
                        tide: "high"
                    }
                }
            }
        ]
    };

    scenes.garden_02 = {
        id: "garden_02",

        region: "garden",
        name: "여섯 기둥의 정원",

        background:
            "./assets/backgrounds/garden/garden_02.webp",

        backgroundNight:
            "./assets/backgrounds/garden/garden_02_night.webp",

        placeholder: "garden-pillars",

        description:
            "여섯 개의 오래된 기둥이 중앙의 석조 장치를 둘러싸고 있다.",

        hotspots: [
            {
                id: "inspect_garden_pillars_day",

                type: "inspect",

                label: "오래된 기둥",

                message:
                    "기둥에는 희미한 문양이 남아 있다. 햇빛 아래에서는 제대로 읽을 수 없다.",

                x: 3,
                y: 10,
                width: 25,
                height: 60,

                conditions: {
                    environment: {
                        timeOfDay: "day"
                    }
                }
            },
            {
                id: "read_garden_moon_symbols",

                type: "clue",
                clue: "garden_moon_symbols",

                label: "달빛에 드러난 문양",

                x: 3,
                y: 10,
                width: 25,
                height: 60,

                conditions: {
                    environment: {
                        timeOfDay: "night"
                    }
                }
            },
            {
                id: "garden_device_day",

                type: "inspect",

                label: "잠들어 있는 기억의 장치",

                message:
                    "중앙 장치는 달빛이 비칠 때 작동하는 것 같다.",

                x: 32,
                y: 25,
                width: 36,
                height: 45,

                conditions: {
                    flags: {
                        gardenMemoryUnlocked: false
                    },

                    environment: {
                        timeOfDay: "day"
                    }
                }
            },
            {
                id: "garden_memory_device",

                type: "symbol-puzzle",
                puzzle: "garden_memory_device",

                label: "기억의 장치",

                x: 32,
                y: 25,
                width: 36,
                height: 45,

                conditions: {
                    flags: {
                        gardenMemoryUnlocked: false
                    },

                    environment: {
                        timeOfDay: "night"
                    }
                }
            },
            {
                id: "read_garden_memory",

                type: "clue",
                clue: "garden_memory",

                label: "봉인 속의 기록",

                x: 32,
                y: 25,
                width: 36,
                height: 45,

                conditions: {
                    flags: {
                        gardenMemoryUnlocked: true
                    }
                }
            },
            {
                id: "inspect_garden_flowers",

                type: "inspect",

                label: "기둥 사이의 꽃",

                message:
                    "아무도 돌보지 않는 정원에서 꽃은 여전히 피어나고 있다.",

                x: 72,
                y: 25,
                width: 25,
                height: 45
            },
            {
                id: "back_to_garden_entrance",

                type: "move",
                target: "garden_01",

                label: "정원 입구로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };
}

registerGardenContent();