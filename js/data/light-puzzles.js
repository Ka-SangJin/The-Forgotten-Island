export const lightPuzzles = {
    lighthouse_light: {
        id: "lighthouse_light",

        title: "등대의 광학 장치",

        description:
            "반사판을 회전시켜 빛을 수신 장치까지 전달해야 한다.",

        columns: 6,
        rows: 5,

        source: {
            x: 0,
            y: 2,
            direction: "right"
        },

        target: {
            x: 4,
            y: 2
        },

        mirrors: [
            {
                id: "mirror_1",
                x: 2,
                y: 2,
                orientation: "backslash"
            },
            {
                id: "mirror_2",
                x: 2,
                y: 0,
                orientation: "slash"
            },
            {
                id: "mirror_3",
                x: 4,
                y: 0,
                orientation: "slash"
            }
        ],

        obstacles: [],

        conditions: {
            environment: {
                timeOfDay: "night"
            }
        },

        successMessage:
            "등대의 빛이 어두운 바다를 가로지른다. 멀리 떨어진 절벽에서 희미한 빛이 응답한다.",

        failureMessage:
            "빛이 아직 수신 장치에 도달하지 않았다.",

        lockedMessage:
            "광학 장치는 달빛이 비칠 때만 작동하는 것 같다.",

        solvedMessage:
            "등대의 광학 장치가 정상적으로 작동하고 있다.",

        effects: {
            flags: {
                lighthouseActivated: true,
                caveUnlocked: true
            }
        }
    }
};