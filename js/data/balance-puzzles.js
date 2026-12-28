export const balancePuzzles = {
    island_balance: {
        id: "island_balance",

        title: "섬의 균형 장치",

        description:
            "네 유물의 에너지 흐름을 올바르게 정렬해야 한다.",

        rings: [
            {
                id: "sun",
                name: "태양",
                glyph: "☀"
            },
            {
                id: "moon",
                name: "달",
                glyph: "☾"
            },
            {
                id: "high",
                name: "밀물",
                glyph: "↑"
            },
            {
                id: "low",
                name: "썰물",
                glyph: "↓"
            }
        ],

        positions: 4,

        initial: [0, 2, 1, 3],

        answer: [2, 1, 3, 0],

        controls: [
            [1, 1, 0, 0],
            [0, 1, 1, 0],
            [0, 0, 1, 1],
            [0, 0, 0, 1]
        ],

        requiredScene: "sunken_core",

        requiredRelics: [
            "relic_sun",
            "relic_moon",
            "relic_high_tide",
            "relic_low_tide"
        ],

        conditions: {
            flags: {
                lighthouseUnlocked: true,
                caveUnlocked: true,
                tideRelicsAcquired: true,
                gardenMemoryUnlocked: true,
                sunkenSealOpened: true
            }
        },

        lockedMessage:
            "아직 모든 에너지가 중심 장치에 연결되지 않았다.",

        failureMessage:
            "장치의 에너지 흐름이 불안정하다.",

        successMessage:
            "네 유물의 에너지가 하나로 연결되었다. 섬의 균형이 복원되었다.",

        solvedMessage:
            "중심 장치는 안정적으로 작동하고 있다.",

        effects: {
            flags: {
                islandBalanceRestored: true,
                finalChoiceUnlocked: true
            }
        }
    }
};