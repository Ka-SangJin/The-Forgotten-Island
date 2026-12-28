export const inspections = {
    wreck_detail: {
        id: "wreck_detail",
        name: "난파선 내부",
        background: "./assets/backgrounds/beach/wreck_closed.webp",
        backgroundOpened: "./assets/backgrounds/beach/wreck_opened.webp",
        placeholder: "wreck-detail",

        description:
            "부서진 나무판자 사이에 작은 공간이 보인다.",

        hotspots: [
            {
                id: "inspect_planks",
                type: "puzzle",
                puzzle: "wreck_planks",
                label: "고정된 나무판자",

                x: 20,
                y: 25,
                width: 60,
                height: 50,

                conditions: {
                    flags: {
                        wreckOpened: false
                    }
                }
            },
            {
                id: "collect_stone_disc",
                type: "collect",
                item: "stone_disc",
                label: "고대 원형 석판",

                x: 35,
                y: 30,
                width: 30,
                height: 40,

                conditions: {
                    flags: {
                        wreckOpened: true
                    }
                }
            },
            {
                id: "inspect_empty_wreck",
                type: "inspect",
                label: "비어 있는 공간",

                message:
                    "석판이 놓여 있던 공간이다. 누군가 의도적으로 이곳에 숨겨 둔 것 같다.",

                x: 25,
                y: 25,
                width: 50,
                height: 50,

                conditions: {
                    flags: {
                        wreckOpened: true,
                        collected_collect_stone_disc: true
                    }
                }
            }
        ]
    },

    stairs_detail: {
        id: "stairs_detail",
        name: "해안의 돌계단",
        background: "./assets/backgrounds/beach/stairs_high.webp",
        backgroundLow: "./assets/backgrounds/beach/stairs_low.webp",
        placeholder: "stairs-detail",

        description:
            "오래된 돌계단이 바다를 향해 이어진다.",

        hotspots: [
            {
                id: "inspect_water",
                type: "inspect",
                label: "바닷물",

                message:
                    "물이 빠진다면 계단 아래를 조사할 수 있을 것 같다.",

                x: 25,
                y: 30,
                width: 50,
                height: 50,

                conditions: {
                    environment: {
                        tide: "high"
                    }
                }
            },
            {
                id: "inspect_exposed_stairs",
                type: "inspect",
                label: "드러난 돌계단",

                message:
                    "물이 빠진 자리에서 오래된 석조 입구가 드러났다.",

                x: 25,
                y: 30,
                width: 50,
                height: 50,

                conditions: {
                    environment: {
                        tide: "low"
                    }
                }
            }
        ]
    },

    pillar_detail: {
        id: "pillar_detail",
        name: "고대 돌기둥",
        background: "./assets/backgrounds/forest/pillar_detail.webp",
        placeholder: "pillar-detail",

        description:
            "오랜 세월에도 문양은 선명하게 남아 있다.",

        hotspots: [
            {
                id: "sun_symbol",
                type: "inspect",
                label: "태양 문양",

                message:
                    "태양을 상징하는 문양이다.",

                x: 15,
                y: 20,
                width: 25,
                height: 55
            },
            {
                id: "moon_symbol",
                type: "inspect",
                label: "달 문양",

                message:
                    "초승달을 닮은 문양이다.",

                x: 40,
                y: 20,
                width: 20,
                height: 55
            },
            {
                id: "wave_symbol",
                type: "inspect",
                label: "파도 문양",

                message:
                    "서로 반대 방향으로 흐르는 파도가 새겨져 있다.",

                x: 60,
                y: 20,
                width: 25,
                height: 55
            }
        ]
    },

    gate_detail: {
        id: "gate_detail",
        name: "돌문의 원형 장치",
        background: "./assets/backgrounds/forest/gate_socket_empty.webp",
        backgroundOpened: "./assets/backgrounds/forest/gate_socket_inserted.webp",
        placeholder: "gate-detail",

        description:
            "돌문 중앙에 정교하게 만들어진 원형 장치가 있다.",

        hotspots: [
            {
                id: "inspect_socket",
                type: "puzzle",
                puzzle: "forest_gate",
                label: "원형 홈",

                x: 35,
                y: 25,
                width: 30,
                height: 50,

                conditions: {
                    flags: {
                        forestGateOpened: false
                    }
                }
            },
            {
                id: "inspect_inserted_disc",
                type: "inspect",
                label: "장착된 석판",

                message:
                    "석판이 돌문에 고정되어 있다. 문양 사이로 희미한 빛이 흐른다.",

                x: 35,
                y: 25,
                width: 30,
                height: 50,

                conditions: {
                    flags: {
                        forestGateOpened: true
                    }
                }
            }
        ]
    },

    guardian_detail: {
        id: "guardian_detail",
        name: "고대 수호자",
        background: "./assets/backgrounds/temple/guardian_detail.webp",
        placeholder: "guardian-detail",

        description:
            "서로 얽힌 석조 구조물의 중앙에 정교한 원형 장치가 자리하고 있다.",

        hotspots: [
            {
                id: "guardian_socket",
                type: "relic-device",
                label: "유물 장착 장치",

                x: 35,
                y: 28,
                width: 30,
                height: 44
            },
            {
                id: "guardian_left",
                type: "inspect",
                label: "왼쪽 석조 구조물",

                message:
                    "차가운 돌 표면 아래에서 희미한 진동이 느껴진다.",

                x: 5,
                y: 15,
                width: 25,
                height: 65
            },
            {
                id: "guardian_right",
                type: "inspect",
                label: "오른쪽 석조 구조물",

                message:
                    "오랜 세월이 흘렀음에도 정교한 문양이 남아 있다.",

                x: 70,
                y: 15,
                width: 25,
                height: 65
            },
            {
                id: "guardian_first_relics",
                type: "collect-relics",

                relics: [
                    "relic_sun",
                    "relic_moon"
                ],

                label: "비문 아래의 작은 공간",

                x: 25,
                y: 78,
                width: 50,
                height: 15,

                conditions: {
                    flags: {
                        firstRelicsAcquired: false
                    }
                },

                effects: {
                    flags: {
                        firstRelicsAcquired: true
                    }
                }
            },
            {
                id: "guardian_inscription",
                type: "inspect",
                label: "하단의 비문",

                message:
                    "빛은 돌아오고, 물은 물러난다. 섬은 잊지 않는다.",

                x: 25,
                y: 78,
                width: 50,
                height: 15,

                conditions: {
                    flags: {
                        firstRelicsAcquired: true
                    }
                }
            }
        ]
    }
};