export const recipes = [
    {
        id: "print_stars",

        parts: [
            "photo_paper",
            "star_plate"
        ],

        consume: [
            "photo_paper"
        ],

        result: "star_print",

        action: "별자리 인화",

        note:
            "감광지만 소모됩니다. 황동판은 남습니다."
    }
];


recipes.push({
    id:"awaken_lantern",

    parts:[
        "keeper_lantern",
        "crystal_pearl"
    ],

    consume:[
        "keeper_lantern"
    ],

    result:"memory_lantern",

    action:"기억의 등불 밝히기",

    note:
        "등불에 수정 진주의 빛을 옮깁니다. 수정 진주는 남습니다."
});
