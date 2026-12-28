
export const puzzles = {
    wreck_planks: {
        id: "wreck_planks",

        name: "난파선의 숨겨진 공간",

        requiredItem: "crowbar",

        consumeItem: false,

        successMessage:
            "쇠지렛대로 나무판자를 들어 올렸다. 그 아래에 작은 물건이 숨겨져 있다.",

        failureMessage:
            "나무판자가 단단하게 고정되어 있다. 들어 올릴 수 있는 도구가 필요하다.",

        wrongItemMessage:
            "이 물건으로는 나무판자를 들어 올릴 수 없다.",

        solvedMessage:
            "나무판자는 이미 제거되어 있다.",

        effects: {
            flags: {
                wreckOpened: true
            }
        }
    },

    forest_gate: {
        id: "forest_gate",

        name: "숲속의 고대 돌문",

        requiredItem: "stone_disc",

        consumeItem: true,

        successMessage:
            "석판이 홈에 정확히 들어맞았다. 낮은 진동과 함께 거대한 돌문이 열리기 시작한다.",

        failureMessage:
            "원형 홈에 정확히 들어맞는 물건이 필요하다.",

        wrongItemMessage:
            "이 물건은 원형 홈에 맞지 않는다.",

        solvedMessage:
            "돌문은 이미 열려 있다.",

        effects: {
            flags: {
                forestGateOpened: true
            }
        }
    }
};
