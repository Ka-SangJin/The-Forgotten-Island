import {
    scenes
} from "./scenes.js";

import {
    clues
} from "./clues.js";

export function registerStars() {
    const room = scenes.lighthouse_03;

    if (
        !room.hotspots.some(
            h => h.id === "lighthouse_light_solved"
        )
    ) {
        throw Error("Missing lighthouse device");
    }

    room.hotspots = room.hotspots.filter(
        h => h.id !== "to_observatory"
    );

    room.hotspots.push({
        id: "to_observatory",

        type: "move",

        target: "observatory",

        label: "숨겨진 관측실",

        direction: "left",

        x: 3,
        y: 76,
        width: 24,
        height: 21,

        conditions: {
            flags: {
                starsAligned: true
            }
        }
    });

    clues.star_record = {
        id: "star_record",

        title: "관측자의 마지막 밤",

        region: "lighthouse",

        location: "숨겨진 관측실",

        category: "record",

        content: [
            "여섯 척의 배가 수평선에서 사라졌다.",
            "",
            "그날 밤, 하늘에 별 하나가 더 생겼다.",
            "",
            "나는 한참 동안 망원경을 들여다보았다.",
            "",
            "그건 별이 아니었다.",
            "",
            "빈 배에 두고 온 내 등불이었다."
        ].join("\n")
    };

    scenes.observatory = {
        id: "observatory",

        name: "숨겨진 관측실",

        region: "lighthouse",

        placeholder: "lighthouse-top",

        background:
            "./assets/backgrounds/lighthouse/observatory.webp",

        description:
            "창문이 없는 방이다. 천장에는 바다 위의 별들이 비친다.",

        hotspots: [
            {
                id: "collect_photo_paper",

                type: "collect",

                item: "photo_paper",

                label: "푸른 감광지 봉투",

                x: 6,
                y: 56,
                width: 14,
                height: 17,

                conditions: {
                    flags: {
                        collected_collect_photo_paper: false,
                        crafted_print_stars: false
                    }
                }
            },

            {
                id: "read_star_record",

                type: "clue",

                clue: "star_record",

                label: "관측 일지",

                x: 8,
                y: 75,
                width: 29,
                height: 21
            },

            {
                id: "star_scope",

                type: "inspect",

                label: "오래된 망원경",

                message:
                    "렌즈 너머로 일곱 번째 배가 보인다. 방금 누군가 등불을 껐다.",

                x: 59,
                y: 28,
                width: 37,
                height: 44
            },

            {
                id: "leave_observatory",

                type: "move",

                target: "lighthouse_03",

                direction: "back",

                label: "전망실로",

                x: 40,
                y: 81,
                width: 21,
                height: 18
            }
        ]
    };
}
