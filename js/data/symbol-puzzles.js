export const symbols = {
    sun: {
        id: "sun",
        name: "태양",
        glyph: "☀"
    },

    moon: {
        id: "moon",
        name: "달",
        glyph: "☾"
    },

    wave: {
        id: "wave",
        name: "파도",
        glyph: "≋"
    },

    star: {
        id: "star",
        name: "별",
        glyph: "✧"
    }
};

export const symbolPuzzles = {
    village_lighthouse_gate: {
        id: "village_lighthouse_gate",

        title: "고대 문양 장치",

        description:
            "네 개의 문양을 올바른 순서대로 선택해야 할 것 같다.",

        availableSymbols: [
            "sun",
            "moon",
            "wave",
            "star"
        ],

        answer: [
            "moon",
            "sun",
            "wave",
            "moon"
        ],

        successMessage:
            "낮은 진동이 느껴진다. 등대로 이어지는 길이 열렸다.",

        failureMessage:
            "아무런 반응도 일어나지 않는다.",

        solvedMessage:
            "장치는 이미 작동하고 있다.",

        effects: {
            flags: {
                lighthouseUnlocked: true
            }
        }
    }
};