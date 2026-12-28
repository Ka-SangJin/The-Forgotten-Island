export const altars = {
    guardian_altar: {
        id: "guardian_altar",
        name: "수호자의 제단",
        scene: "temple_01",
        inspection: "guardian_detail",

        description:
            "섬의 환경을 제어하는 중심 장치다."
    },

    cave_altar: {
        id: "cave_altar",
        name: "수정의 제단",
        scene: "cave_03",

        description:
            "수정의 에너지를 이용하는 보조 제단이다.",

        conditions: {
            flags: {
                tideRelicsAcquired: true
            }
        }
    },

    garden_altar: {
        id: "garden_altar",
        name: "기억의 제단",
        scene: "garden_02",

        description:
            "여섯 기둥의 에너지가 모이는 오래된 제단이다.",

        conditions: {
            flags: {
                gardenMemoryUnlocked: true
            }
        }
    }
};