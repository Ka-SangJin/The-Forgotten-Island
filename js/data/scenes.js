export const scenes = {
    beach_01: {
        id: "beach_01",
        region: "beach",
        name: "낯선 해변",
        background: "./assets/backgrounds/beach/beach_01.webp",
        placeholder: "beach",
        description:
            "잔잔한 파도가 모래사장에 밀려온다. 숲으로 이어지는 오래된 돌계단이 보인다.",

        hotspots: [
            {
                id: "collect_crowbar",
                type: "collect",
                item: "crowbar",
                label: "모래에 묻힌 물건",
                x: 27,
                y: 71,
                width: 14,
                height: 13
            },
            {
                id: "to_wreck",
                type: "move",
                target: "beach_02",
                label: "난파선",
                direction: "left",
                x: 0,
                y: 35,
                width: 31,
                height: 38
            },
            {
                id: "to_forest",
                type: "move",
                target: "forest_01",
                label: "숲 입구",
                direction: "forward",
                x: 37,
                y: 36,
                width: 26,
                height: 30
            },
            {
                id: "to_cliff",
                type: "move",
                target: "beach_03",
                label: "해안 절벽",
                direction: "right",
                x: 66,
                y: 23,
                width: 26,
                height: 44
            }
        ]
    },

    beach_02: {
        id: "beach_02",
        region: "beach",
        name: "난파선",
        background: "./assets/backgrounds/beach/beach_02.webp",
        placeholder: "wreck",
        description:
            "오래된 목조 선박이 모래에 반쯤 묻혀 있다. 부서진 선체 사이로 어두운 공간이 보인다.",

        hotspots: [
            {
                id: "inspect_wreck",
                type: "zoom",
                target: "wreck_detail",
                label: "부서진 선체 조사",
                x: 34,
                y: 43,
                width: 27,
                height: 23
            },
            {
                id: "back_to_beach",
                type: "move",
                target: "beach_01",
                label: "해변으로",
                direction: "back",
                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    },

    beach_03: {
        id: "beach_03",
        region: "beach",
        name: "해안 절벽",
        background: "./assets/backgrounds/beach/beach_03.webp",
        placeholder: "cliff",
        description:
            "절벽 아래로 바닷물이 흐른다. 물속에 인공적으로 만들어진 돌계단이 보인다.",

        hotspots: [
            {
                id: "inspect_stairs",
                type: "zoom",
                target: "stairs_detail",
                label: "잠긴 돌계단",
                x: 30,
                y: 35,
                width: 40,
                height: 40
            },
            {
                id: "back_to_beach",
                type: "move",
                target: "beach_01",
                label: "해변으로",
                direction: "back",
                x: 40,
                y: 78,
                width: 20,
                height: 20
            }
        ]
    },

    forest_01: {
        id: "forest_01",
        region: "forest",
        name: "숲 입구",
        background: "./assets/backgrounds/forest/forest_01.webp",
        placeholder: "forest",
        description:
            "울창한 나무 사이로 오래된 돌길이 이어진다. 이상하게도 새소리가 들리지 않는다.",

        hotspots: [
            {
                id: "to_forest_gate",
                type: "move",
                target: "forest_02",
                label: "숲 안쪽으로",
                direction: "forward",
                x: 38,
                y: 20,
                width: 24,
                height: 45
            },
            {
                id: "inspect_pillar",
                type: "zoom",
                target: "pillar_detail",
                label: "오래된 돌기둥",
                x: 5,
                y: 25,
                width: 25,
                height: 45
            },
            {
                id: "back_to_beach",
                type: "move",
                target: "beach_01",
                label: "해변으로",
                direction: "back",
                x: 40,
                y: 78,
                width: 20,
                height: 20
            }
        ]
    },

    forest_02: {
        id: "forest_02",
        region: "forest",
        name: "숲속 돌문",
        background: "./assets/backgrounds/forest/forest_gate_closed.webp",
        backgroundOpened: "./assets/backgrounds/forest/forest_gate_opened.webp",
        placeholder: "gate",
        description:
            "거대한 돌문이 숲의 안쪽을 가로막고 있다.",

        hotspots: [
            {
                id: "inspect_gate",
                type: "zoom",
                target: "gate_detail",
                label: "돌문 조사",
                x: 30,
                y: 15,
                width: 40,
                height: 55,
                conditions: {
                    flags: {
                        forestGateOpened: false
                    }
                }
            },
            {
                id: "to_temple_path",
                type: "move",
                target: "forest_03",
                label: "열린 돌문 너머로",
                direction: "forward",
                x: 30,
                y: 15,
                width: 40,
                height: 55,
                conditions: {
                    flags: {
                        forestGateOpened: true
                    }
                }
            },
            {
                id: "back_to_forest",
                type: "move",
                target: "forest_01",
                label: "숲 입구로",
                direction: "back",
                x: 40,
                y: 78,
                width: 20,
                height: 20
            }
        ]
    },

    forest_03: {
        id: "forest_03",
        region: "forest",
        name: "잊혀진 돌길",
        background: "./assets/backgrounds/forest/forest_03.webp",
        placeholder: "temple-path",
        description:
            "돌문 너머에는 오랫동안 아무도 지나가지 않은 길이 펼쳐져 있다.",

        hotspots: [
            {
                id: "inspect_old_path",
                type: "inspect",
                label: "오래된 돌길",
                message:
                    "돌길 위에 쌓인 낙엽 사이로 희미한 금빛 문양이 보인다.",
                x: 35,
                y: 45,
                width: 30,
                height: 25
            },
            {
                id: "to_temple",
                type: "move",
                target: "temple_01",
                label: "신전으로",
                direction: "forward",
                x: 35,
                y: 10,
                width: 30,
                height: 30
            },
            {
                id: "back_to_gate",
                type: "move",
                target: "forest_02",
                label: "돌문으로",
                direction: "back",
                x: 40,
                y: 78,
                width: 20,
                height: 20
            }
        ]
    },

    temple_01: {
        id: "temple_01",
        region: "temple",
        name: "수호자의 신전",
        background: "./assets/backgrounds/temple/temple_01.webp",
        backgroundNight: "./assets/backgrounds/temple/temple_01_night.webp",
        placeholder: "temple",
        description:
            "숲 깊은 곳에 자리한 오래된 신전이다. 이상하게도 이곳에서는 마음이 편안해진다.",

        hotspots: [
            {
                id: "inspect_guardian",
                type: "zoom",
                target: "guardian_detail",
                label: "고대 수호자",
                x: 30,
                y: 15,
                width: 40,
                height: 55
            },
            {
                id: "inspect_temple_floor",
                type: "inspect",
                label: "신전 바닥의 문양",
                message:
                    "태양과 달, 서로 반대 방향으로 흐르는 두 개의 파도가 새겨져 있다.",
                x: 30,
                y: 71,
                width: 40,
                height: 7
            },
            {
                id: "village_path_locked",
                type: "inspect",
                label: "신전 옆의 통로",
                message:
                    "오래된 통로에 희미한 빛이 흐른다. 수호자의 장치와 관련이 있는 것 같다.",
                x: 75,
                y: 25,
                width: 23,
                height: 45,
                conditions: {
                    flags: {
                        firstRelicsAcquired: false
                    }
                }
            },
            {
                id: "to_village",
                type: "move",
                target: "village_01",
                label: "마을로 이어지는 길",
                direction: "right",
                x: 75,
                y: 25,
                width: 23,
                height: 45,
                conditions: {
                    flags: {
                        firstRelicsAcquired: true
                    }
                }
            },
            {
                id: "back_to_path",
                type: "move",
                target: "forest_03",
                label: "돌길로",
                direction: "back",
                x: 40,
                y: 78,
                width: 20,
                height: 20
            }
        ]
    },

    village_01: {
        id: "village_01",
        region: "village",
        name: "버려진 마을 입구",
        background: "./assets/backgrounds/village/village_01.webp",
        placeholder: "village",
        description:
            "오래된 집들이 돌길을 따라 늘어서 있다. 사람이 살았던 흔적은 있지만 어디에서도 인기척이 느껴지지 않는다.",

        hotspots: [
            {
                id: "to_village_house",
                type: "move",
                target: "village_house",
                label: "버려진 주택",
                direction: "left",
                x: 3,
                y: 20,
                width: 30,
                height: 50
            },
            {
                id: "to_village_square",
                type: "move",
                target: "village_02",
                label: "마을 광장",
                direction: "forward",
                x: 38,
                y: 20,
                width: 25,
                height: 48
            },
            {
                id: "to_village_archive",
                type: "move",
                target: "village_archive",
                label: "기록 보관소",
                direction: "right",
                x: 70,
                y: 20,
                width: 27,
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
    },

    village_02: {
        id: "village_02",
        region: "village",
        name: "마을 광장",
        background: "./assets/backgrounds/village/village_02.webp",
        placeholder: "village-square",
        description:
            "한때 마을 사람들이 모였을 넓은 공간이다. 지금은 바람에 흔들리는 풀만이 움직이고 있다.",

        hotspots: [
            {
                id: "inspect_square_center",
                type: "inspect",
                label: "광장 중앙",
                message:
                    "돌바닥에는 오래된 문양이 남아 있다. 신전에서 보았던 문양과 비슷하다.",
                x: 30,
                y: 35,
                width: 40,
                height: 35
            },
            {
                id: "inspect_square_houses",
                type: "inspect",
                label: "광장 주변 건물",
                message:
                    "문과 창문은 닫혀 있다. 마을 전체가 오랫동안 비어 있었던 것 같다.",
                x: 5,
                y: 10,
                width: 23,
                height: 55
            },
            {
                id: "back_to_village",
                type: "move",
                target: "village_01",
                label: "마을 입구로",
                direction: "back",
                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    },

    village_house: {
        id: "village_house",
        region: "village",
        name: "버려진 주택",
        background: "./assets/backgrounds/village/village_house.webp",
        placeholder: "village-house",
        description:
            "누군가 생활했던 공간이다. 물건들은 제자리에 남아 있지만 주인은 어디에도 없다.",

        hotspots: [
            {
                id: "inspect_house_table",
                type: "inspect",
                label: "오래된 생활용품",
                message:
                    "평범한 일상에 사용되었던 물건들이다. 모두 그대로 남겨져 있다.",
                x: 25,
                y: 40,
                width: 45,
                height: 30
            },
            {
                id: "inspect_house_corner",
                type: "inspect",
                label: "방 안쪽",
                message:
                    "오랫동안 사람이 돌아오지 않은 듯 먼지가 쌓여 있다.",
                x: 72,
                y: 15,
                width: 25,
                height: 55
            },
            {
                id: "back_to_village",
                type: "move",
                target: "village_01",
                label: "마을 입구로",
                direction: "back",
                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    },

    village_archive: {
        id: "village_archive",
        region: "village",
        name: "기록 보관소",
        background: "./assets/backgrounds/village/village_archive.webp",
        placeholder: "village-archive",
        description:
            "오래된 문서와 기록이 보관된 장소다. 이곳에서 섬에 관한 정보를 찾을 수 있을 것 같다.",

        hotspots: [
            {
                id: "inspect_archive_desk",
                type: "inspect",
                label: "기록이 놓인 책상",
                message:
                    "여러 기록이 남아 있다. 자세히 살펴볼 필요가 있을 것 같다.",
                x: 30,
                y: 35,
                width: 40,
                height: 40
            },
            {
                id: "inspect_archive_shelves",
                type: "inspect",
                label: "오래된 기록물",
                message:
                    "마을의 역사를 기록한 문서들이다. 일부는 습기로 인해 읽기 어렵다.",
                x: 3,
                y: 10,
                width: 25,
                height: 60
            },
            {
                id: "back_to_village",
                type: "move",
                target: "village_01",
                label: "마을 입구로",
                direction: "back",
                x: 40,
                y: 82,
                width: 20,
                height: 16
            }
        ]
    }
};

scenes.forest_01.hotspots.push({
    id: "to_water_hut",

    type: "move",

    target: "forest_water",

    label: "물소리가 나는 오솔길",

    direction: "right",

    x: 73,
    y: 28,
    width: 23,
    height: 40
});

scenes.forest_water = {
    id: "forest_water",

    region: "forest",

    name: "물지기의 오두막",

    background:
        "./assets/backgrounds/forest/water.webp",

    placeholder: "forest",

    description:
        "아무도 없는 오두막에 물소리가 끊이지 않는다. 두 개의 통이 저울 위에 놓여 있다.",

    hotspots: [
        {
            id: "forest_measure_device",

            type: "inspect",

            label: "물지기의 저울",

            message: "두 개의 물통이다.",

            x: 37,
            y: 42,
            width: 25,
            height: 25
        },

        {
            id: "water_hut_note",

            type: "inspect",

            label: "기둥의 글씨",

            message:
                "다섯에서 셋을 덜어 낸 물을 작은 통에 남겨 두어라. 빈자리만큼만 다시 흐를 것이다.",

            x: 18,
            y: 32,
            width: 13,
            height: 16
        },

        {
            id: "water_hut_exit",

            type: "move",

            target: "forest_01",

            direction: "back",

            label: "숲 입구로",

            x: 36,
            y: 80,
            width: 28,
            height: 18
        }
    ]
};
