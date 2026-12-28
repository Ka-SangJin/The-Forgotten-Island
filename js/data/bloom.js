
export function registerBloom(scenes) {
    const lake = scenes.cave_02;

    const water = lake.hotspots.find(
        h => h.id === "inspect_cave_water"
    );

    if (!water) {
        throw Error("Missing cave water");
    }

    if (lake.hotspots.some(
        h => h.id === "enter_bloom"
    )) {
        return;
    }

    water.conditions = {
        flags: {
            lakeBloomed: false
        }
    };

    lake.hotspots.push({
        id: "enter_bloom",
        type: "move",
        target: "cave_bloom",
        direction: "forward",
        label: "수면 위의 푸른 빛",

        x: water.x,
        y: water.y,
        width: water.width,
        height: water.height,

        conditions: {
            flags: {
                lakeBloomed: true
            }
        }
    });

    const back = (id,target,label) => ({
        id,
        type: "move",
        target,
        label,
        direction: "back",
        x: 36,
        y: 82,
        width: 28,
        height: 18
    });

    scenes.cave_bloom = {
        id: "cave_bloom",
        region: "cave",

        name: "빛이 닿은 호수",

        placeholder: "cave",

        background:
            "./assets/backgrounds/cave/cave_02_bloom.webp",

        description:
            "물 위로 작은 석단이 솟아올랐다. 계단 끝에서 꽃 한 송이가 빛난다.",

        hotspots: [
            {
                id: "approach_bloom",
                type: "move",
                target: "cave_flower",
                direction: "forward",
                label: "석단의 수정꽃",
                x: 41,
                y: 30,
                width: 26,
                height: 32
            },

            back(
                "leave_bloom",
                "cave_02",
                "지하 호수로"
            )
        ]
    };

    scenes.cave_flower = {
        id: "cave_flower",
        region: "cave",

        name: "수정꽃",

        placeholder: "cave",

        background:
            "./assets/backgrounds/cave/crystal_flower_detail.webp",

        description:
            "꽃잎 안쪽에 비친 내 모습이 한 박자 늦게 고개를 든다.",

        hotspots: [
            {
                id: "take_bloom_pearl",
                type: "inspect",
                label: "꽃의 중심",

                message:
                    "꽃잎 사이로 희미한 빛이 새어 나온다.",

                x: 41,
                y: 38,
                width: 18,
                height: 24
            },

            back(
                "leave_flower",
                "cave_bloom",
                "석단에서 내려가기"
            )
        ]
    };
}
