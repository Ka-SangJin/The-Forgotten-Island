import {
    scenes
} from "../data/scenes.js";

const regions = [
    ["pier", "선착장", 12, 45],
    ["beach", "해변", 35, 85],
    ["forest", "숲", 29, 64],
    ["temple", "수호자의 신전", 43, 45],
    ["village", "마을", 25, 26],
    ["lighthouse", "등대", 59, 14],
    ["cave", "수정 동굴", 74, 32],
    ["garden", "달의 정원", 60, 66],
    ["sunken-temple", "가라앉은 신전", 79, 84]
];

export function buildMap(state) {
    const seen = new Set([
        ...state.visitedScenes,
        state.currentScene
    ]);

    const groups = regions.map(
        ([id, title, x, y]) => {
            const all = Object.entries(scenes)
                .filter(
                    ([, scene]) => scene.region === id
                );

            const places = all
                .filter(([key]) => seen.has(key))
                .map(([key, scene]) => ({
                    name: scene.name ?? scene.title,

                    current:
                        key === state.currentScene
                }));

            return {
                id,
                x,
                y,

                title: places.length
                    ? title
                    : "미탐험",

                places,

                total: all.length,

                current: places.some(
                    place => place.current
                )
            };
        }
    );

    return {
        groups,

        count: groups.reduce(
            (n, group) =>
                n + group.places.length,
            0
        ),

        total: Object.keys(scenes).length
    };
}


import {
    buildDetailedMap
} from "./expansion-map.js";

export function buildExtendedMap(state) {
    return buildDetailedMap(
        state,
        buildMap(state)
    );
}