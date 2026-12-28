import "./lighthouse-content.js";

import { scenes } from "./scenes.js";
import { inspections } from "./inspections.js";
import { clues } from "./clues.js";
import { symbolPuzzles } from "./symbol-puzzles.js";

export function registerCaveContent() {
    clues.lighthouse_signal = {
        id: "lighthouse_signal",
        title: "바다 너머의 신호",
        region: "lighthouse",
        location: "등대 전망실",
        category: "record",

        content: [
            "등대의 빛이 바다를 가로지르자",
            "멀리 떨어진 절벽에서 빛이 응답했다.",
            "",
            "신호는 일정한 간격으로 반복된다.",
            "누군가 보내는 신호라기보다는",
            "오래전에 만들어진 장치의 응답 같다.",
            "",
            "수호자의 신전 왼쪽 통로에서도",
            "같은 빛이 흐르기 시작했다."
        ].join("\n")
    };

    clues.cave_crystal_record = {
        id: "cave_crystal_record",
        title: "수정에 새겨진 기록",
        region: "cave",
        location: "수정의 방",
        category: "symbol",

        content: [
            "달이 바다를 부르면",
            "물결이 섬을 감싼다.",
            "",
            "태양이 떠오르면",
            "물결은 다시 물러난다.",
            "",
            "달 → 파도 → 태양 → 파도",
            "",
            "수정 아래의 장치와 관련된 기록이다."
        ].join("\n")
    };

    clues.cave_water_record = {
        id: "cave_water_record",
        title: "물 아래의 길",
        region: "cave",
        location: "지하 호수",
        category: "mechanism",

        content: [
            "이 섬의 바다는 달의 움직임만을",
            "따르지 않는다.",
            "",
            "두 개의 유물은 물의 높이를",
            "서로 반대 방향으로 변화시킨다.",
            "",
            "물이 물러났을 때",
            "해안의 오래된 계단을 찾아라."
        ].join("\n")
    };

    symbolPuzzles.cave_tide_device = {
        id: "cave_tide_device",

        title: "조수의 봉인",

        description:
            "수정 아래에 새겨진 문양의 순서를 입력해야 한다.",

        availableSymbols: [
            "sun",
            "moon",
            "wave",
            "star"
        ],

        answer: [
            "moon",
            "wave",
            "sun",
            "wave"
        ],

        successMessage:
            "수정 아래에서 낮은 진동이 느껴진다. 봉인된 공간이 열렸다.",

        failureMessage:
            "수정에서 희미한 빛이 나타났다가 사라진다.",

        solvedMessage:
            "조수의 봉인은 이미 해제되었다.",

        effects: {
            flags: {
                tideRelicsUnlocked: true
            }
        }
    };

    const lighthouse = scenes.lighthouse_03;

    const replacedLighthouseIds = [
        "inspect_lighthouse_lens",
        "lighthouse_light_day",
        "lighthouse_light_device",
        "lighthouse_light_solved",
        "read_lighthouse_signal"
    ];

    lighthouse.hotspots =
        lighthouse.hotspots.filter(
            hotspot =>
                !replacedLighthouseIds.includes(
                    hotspot.id
                )
        );

    lighthouse.hotspots.push(
        {
            id: "lighthouse_light_day",
            type: "inspect",
            label: "잠들어 있는 광학 장치",

            message:
                "렌즈에 새겨진 초승달 문양이 보인다. 달빛이 필요할 것 같다.",

            x: 30,
            y: 20,
            width: 40,
            height: 55,

            conditions: {
                flags: {
                    lighthouseActivated: false
                },
                environment: {
                    timeOfDay: "day"
                }
            }
        },
        {
            id: "lighthouse_light_device",
            type: "light-puzzle",
            puzzle: "lighthouse_light",
            label: "광학 장치 작동",

            x: 30,
            y: 20,
            width: 40,
            height: 55,

            conditions: {
                flags: {
                    lighthouseActivated: false
                },
                environment: {
                    timeOfDay: "night"
                }
            }
        },
        {
            id: "lighthouse_light_solved",
            type: "inspect",
            label: "작동 중인 광학 장치",

            message:
                "광학 장치가 정상적으로 작동하고 있다.",

            x: 30,
            y: 20,
            width: 40,
            height: 55,

            conditions: {
                flags: {
                    lighthouseActivated: true
                }
            }
        },
        {
            id: "read_lighthouse_signal",
            type: "clue",
            clue: "lighthouse_signal",
            label: "등대 신호 관찰",

            x: 3,
            y: 20,
            width: 23,
            height: 50,

            conditions: {
                flags: {
                    lighthouseActivated: true
                },
                environment: {
                    timeOfDay: "night"
                }
            }
        }
    );

    const temple = scenes.temple_01;

    temple.hotspots = temple.hotspots.filter(
        hotspot =>
            hotspot.id !== "cave_path_locked" &&
            hotspot.id !== "to_cave"
    );

    temple.hotspots.push(
        {
            id: "cave_path_locked",
            type: "inspect",
            label: "신전 왼쪽 통로",

            message:
                "통로는 어둡다. 아직 장치가 작동하지 않는 것 같다.",

            x: 3,
            y: 25,
            width: 23,
            height: 45,

            conditions: {
                flags: {
                    caveUnlocked: false
                }
            }
        },
        {
            id: "to_cave",
            type: "move",
            target: "cave_01",
            label: "수정 동굴로",
            direction: "left",

            x: 3,
            y: 25,
            width: 23,
            height: 45,

            conditions: {
                flags: {
                    caveUnlocked: true
                }
            }
        }
    );

    scenes.cave_01 = {
        id: "cave_01",
        region: "cave",
        name: "수정 동굴 입구",

        background:
            "./assets/backgrounds/cave/cave_01.webp",

        placeholder: "cave-entrance",

        description:
            "차가운 공기가 흘러나온다. 어둠 속에서 수정의 빛이 희미하게 반짝인다.",

        hotspots: [
            {
                id: "to_cave_lake",
                type: "move",
                target: "cave_02",
                label: "동굴 안쪽으로",
                direction: "forward",

                x: 30,
                y: 15,
                width: 40,
                height: 55
            },
            {
                id: "inspect_cave_wall",
                type: "inspect",
                label: "동굴 벽면",

                message:
                    "자연적으로 형성된 수정 사이에 인공적인 문양이 남아 있다.",

                x: 3,
                y: 20,
                width: 23,
                height: 50
            },
            {
                id: "back_to_temple",
                type: "move",
                target: "temple_01",
                label: "수호자의 신전으로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    scenes.cave_02 = {
        id: "cave_02",
        region: "cave",
        name: "지하 호수",

        background:
            "./assets/backgrounds/cave/cave_02.webp",

        placeholder: "cave-lake",

        description:
            "고요한 호수에 수정의 빛이 반사된다. 물방울이 떨어지는 소리만 들린다.",

        hotspots: [
            {
                id: "read_cave_water_record",
                type: "clue",
                clue: "cave_water_record",
                label: "호수 옆의 비문",

                x: 3,
                y: 30,
                width: 23,
                height: 40
            },
            {
                id: "inspect_cave_water",
                type: "inspect",
                label: "고요한 수면",

                message:
                    "바다와 연결되어 있는 듯하지만 수면은 놀라울 정도로 고요하다.",

                x: 30,
                y: 45,
                width: 40,
                height: 30
            },
            {
                id: "to_crystal_room",
                type: "move",
                target: "cave_03",
                label: "수정의 방",
                direction: "right",

                x: 75,
                y: 15,
                width: 23,
                height: 55
            },
            {
                id: "back_to_cave_entrance",
                type: "move",
                target: "cave_01",
                label: "동굴 입구로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    scenes.cave_03 = {
        id: "cave_03",
        region: "cave",
        name: "수정의 방",

        background:
            "./assets/backgrounds/cave/cave_03.webp",

        placeholder: "crystal-room",

        description:
            "서로 다른 색의 수정들이 오래된 석조 장치를 둘러싸고 있다.",

        hotspots: [
            {
                id: "read_crystal_record",
                type: "clue",
                clue: "cave_crystal_record",
                label: "수정의 비문",

                x: 3,
                y: 20,
                width: 23,
                height: 50
            },
            {
                id: "open_tide_device",
                type: "symbol-puzzle",
                puzzle: "cave_tide_device",
                label: "조수의 봉인",

                x: 30,
                y: 20,
                width: 40,
                height: 45,

                conditions: {
                    flags: {
                        tideRelicsUnlocked: false
                    }
                }
            },
            {
                id: "inspect_tide_device_solved",
                type: "inspect",
                label: "해제된 봉인",

                message:
                    "수정의 빛이 일정한 간격으로 밝아졌다가 어두워진다.",

                x: 30,
                y: 20,
                width: 40,
                height: 45,

                conditions: {
                    flags: {
                        tideRelicsUnlocked: true
                    }
                }
            },
            {
                id: "collect_tide_relics",
                type: "collect-relics",

                relics: [
                    "relic_high_tide",
                    "relic_low_tide"
                ],

                label: "봉인 속의 두 유물",

                x: 30,
                y: 66,
                width: 40,
                height: 14,

                conditions: {
                    flags: {
                        tideRelicsUnlocked: true,
                        tideRelicsAcquired: false
                    }
                },

                effects: {
                    flags: {
                        tideRelicsAcquired: true
                    }
                }
            },
            {
                id: "inspect_empty_tide_socket",
                type: "inspect",
                label: "비어 있는 유물 보관함",

                message:
                    "두 유물이 놓여 있던 자리다. 수호자의 장치에 장착할 수 있을 것 같다.",

                x: 30,
                y: 66,
                width: 40,
                height: 14,

                conditions: {
                    flags: {
                        tideRelicsAcquired: true
                    }
                }
            },
            {
                id: "back_to_cave_lake",
                type: "move",
                target: "cave_02",
                label: "지하 호수로",
                direction: "back",

                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    };

    const guardian = inspections.guardian_detail;

    guardian.hotspots = guardian.hotspots.filter(
        hotspot =>
            hotspot.id !== "guardian_tide_hint"
    );

    guardian.hotspots.push({
        id: "guardian_tide_hint",
        type: "inspect",
        label: "조수의 문양",

        message:
            "두 개의 파도 문양이 빛나고 있다. 이제 바닷물의 높이를 바꿀 수 있다.",

        x: 30,
        y: 4,
        width: 40,
        height: 16,

        conditions: {
            flags: {
                tideRelicsAcquired: true
            }
        }
    });
}

registerCaveContent();