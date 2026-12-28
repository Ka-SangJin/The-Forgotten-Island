import { scenes } from "./scenes.js";
import { inspections } from "./inspections.js";

export function registerVillageContent() {
    const result = registerBaseVillage18B();

    connectHeronWorkshop();

    return result;
}

function registerBaseVillage18B() {
    const house = scenes.village_house;

    house.hotspots = [
        {
            id: "inspect_house_table",
            type: "clue",
            clue: "village_diary",
            label: "책상 위의 일기장",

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
                "생활용품이 그대로 남아 있다. 급하게 떠난 것일까?",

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
    ];

    const archive = scenes.village_archive;

    archive.hotspots = [
        {
            id: "inspect_archive_desk",
            type: "zoom",
            target: "archive_desk_detail",
            label: "기록이 놓인 책상",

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
                "대부분의 기록은 같은 날짜를 마지막으로 끝나 있다.",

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
    ];

    inspections.archive_desk_detail = {
        id: "archive_desk_detail",

        name: "오래된 기록",

        background:
            "./assets/backgrounds/village/village_desk_detail.webp",

        placeholder: "archive-desk",

        description:
            "책상 위에는 서로 다른 내용이 기록된 문서들이 놓여 있다.",

        hotspots: [
            {
                id: "read_last_record",
                type: "clue",
                clue: "archive_last_record",
                label: "마지막 마을 기록",

                x: 8,
                y: 18,
                width: 39,
                height: 65
            },
            {
                id: "read_guardian_record",
                type: "clue",
                clue: "archive_guardian_record",
                label: "수호자에 관한 기록",

                x: 53,
                y: 18,
                width: 39,
                height: 65
            }
        ]
    };

    const square = scenes.village_02;

    square.hotspots = [
        {
            id: "inspect_square_day",
            type: "inspect",
            label: "광장 중앙의 돌바닥",

            message:
                "희미한 문양이 새겨져 있지만 내용을 알아보기 어렵다.",

            x: 30,
            y: 35,
            width: 40,
            height: 35,

            conditions: {
                environment: {
                    timeOfDay: "day"
                }
            }
        },
        {
            id: "inspect_square_night",
            type: "clue",
            clue: "village_square_symbol",
            label: "달빛에 드러난 문양",

            x: 30,
            y: 35,
            width: 40,
            height: 35,

            conditions: {
                environment: {
                    timeOfDay: "night"
                }
            }
        },
        {
            id: "inspect_square_houses",
            type: "inspect",
            label: "광장 주변 건물",

            message:
                "문과 창문은 모두 닫혀 있다. 아무런 인기척도 없다.",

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
    ];
}

registerVillageContent();

import {
    scenes as heronScenes
} from "./scenes.js";

function connectHeronWorkshop() {
    const house = heronScenes.village_house;

    if (
        !house ||
        !Array.isArray(house.hotspots)
    ) {
        throw Error("Missing village_house");
    }

    if (
        !house.hotspots.some(
            h => h.id === "to_heron_workshop"
        )
    ) {
        house.hotspots.push({
            id: "to_heron_workshop",

            type: "move",

            target: "village_workshop",

            label: "벽 뒤의 숨은 문",

            direction: "left",

            x: 2,
            y: 22,
            width: 20,
            height: 49
        });
    }

    heronScenes.village_workshop = {
        id: "village_workshop",

        region: "village",

        name: "왜가리 공방",

        background:
            "./assets/backgrounds/village/workshop.webp",

        placeholder: "village-house",

        description:
            "먼지가 내려앉은 작업대. 저울의 왼쪽 접시만 누군가 닦아 놓은 듯하다.",

        hotspots: [
            {
                id: "heron_socket",

                type: "inspect",

                label: "새 모양의 홈",

                message: "황동 새 모양의 홈이다.",

                x: 37,
                y: 27,
                width: 23,
                height: 47
            },

            {
                id: "heron_note",

                type: "inspect",

                label: "장인의 수첩",

                message:
                    "물지기에게 맡긴 새가 돌아오면, 가벼운 추를 무거운 추보다 한 칸 안쪽에 걸 것.",

                x: 14,
                y: 75,
                width: 28,
                height: 19
            },

            {
                id: "leave_workshop",

                type: "move",

                target: "village_house",

                direction: "back",

                label: "주택으로",

                x: 44,
                y: 82,
                width: 23,
                height: 17
            }
        ]
    };
}

connectHeronWorkshop();
