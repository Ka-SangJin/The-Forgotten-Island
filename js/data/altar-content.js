import "./garden-content.js";

import { scenes } from "./scenes.js";

import {
    inspections
} from "./inspections.js";

export function registerAltarContent() {
    const guardian =
        inspections.guardian_detail;

    const guardianSocket =
        guardian.hotspots.find(
            hotspot =>
                hotspot.id ===
                "guardian_socket"
        );

    if (guardianSocket) {
        guardianSocket.altar =
            "guardian_altar";
    }

    const cave = scenes.cave_03;

    cave.hotspots = cave.hotspots.filter(
        hotspot => ![
            "cave_altar_locked",
            "cave_altar_device"
        ].includes(hotspot.id)
    );

    cave.hotspots.push(
        {
            id: "cave_altar_locked",

            type: "inspect",

            label: "잠들어 있는 수정 제단",

            message:
                "수정의 빛이 제단으로 이어지고 있다. 아직 사용할 수 없는 것 같다.",

            x: 74,
            y: 20,
            width: 23,
            height: 45,

            conditions: {
                flags: {
                    tideRelicsAcquired: false
                }
            }
        },
        {
            id: "cave_altar_device",

            type: "relic-device",

            altar: "cave_altar",

            label: "수정의 제단",

            x: 74,
            y: 20,
            width: 23,
            height: 45,

            conditions: {
                flags: {
                    tideRelicsAcquired: true
                }
            }
        }
    );

    const garden = scenes.garden_02;

    garden.hotspots =
        garden.hotspots.filter(
            hotspot => ![
                "garden_altar_locked",
                "garden_altar_device",
                "inspect_garden_flowers"
            ].includes(hotspot.id)
        );

    garden.hotspots.push(
        {
            id: "garden_altar_locked",

            type: "inspect",

            label: "오래된 보조 제단",

            message:
                "제단에는 아무런 빛도 흐르지 않는다. 중앙의 장치를 먼저 작동시켜야 할 것 같다.",

            x: 72,
            y: 25,
            width: 25,
            height: 45,

            conditions: {
                flags: {
                    gardenMemoryUnlocked: false
                }
            }
        },
        {
            id: "garden_altar_device",

            type: "relic-device",

            altar: "garden_altar",

            label: "기억의 제단",

            x: 72,
            y: 25,
            width: 25,
            height: 45,

            conditions: {
                flags: {
                    gardenMemoryUnlocked: true
                }
            }
        }
    );
}

registerAltarContent();