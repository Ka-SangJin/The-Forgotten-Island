import "./sunken-content.js";

import { scenes } from "./scenes.js";

import { clues } from "./clues.js";

import {
    balancePuzzles
} from "./balance-puzzles.js";

export function registerFinalContent() {
    const puzzle =
        balancePuzzles.island_balance;

    clues.island_balance_record = {
        id: "island_balance_record",

        title: "균형의 원리",

        region: "sunken-temple",

        location: "섬의 중심부",

        category: "mechanism",

        content: [
            "네 가지 힘은 서로 연결되어 있다.",
            "",
            "태양은 달을 움직이고,",
            "달은 바다를 움직이며,",
            "밀물은 썰물을 움직인다.",
            "",
            "마지막 힘은 홀로 움직인다.",
            "",
            "모든 고리가 안정될 때",
            "중심 장치는 다시 깨어날 것이다."
        ].join("\n")
    };

    const core = scenes.sunken_core;

    const replacedIds = [
        "inspect_final_device",
        "inspect_core_energy",
        "final_device_locked",
        "final_balance_device",
        "final_device_restored",
        "read_balance_record"
    ];

    core.hotspots = core.hotspots.filter(
        hotspot =>
            !replacedIds.includes(hotspot.id)
    );

    core.hotspots.push(
        {
            id: "final_device_locked",

            type: "inspect",

            label: "잠들어 있는 중심 장치",

            message: puzzle.lockedMessage,

            x: 30,
            y: 15,
            width: 40,
            height: 55,

            conditions: {
                flags: {
                    tideRelicsAcquired: false,
                    islandBalanceRestored: false
                }
            }
        },
        {
            id: "final_balance_device",

            type: "balance-puzzle",

            puzzle: "island_balance",

            label: "섬의 균형 장치",

            x: 30,
            y: 15,
            width: 40,
            height: 55,

            conditions: {
                flags: {
                    ...puzzle.conditions.flags,
                    islandBalanceRestored: false
                }
            }
        },
        {
            id: "final_device_restored",

            type: "inspect",

            label: "깨어난 중심 장치",

            message:
                "장치의 빛이 안정되었다. 이제 마지막 결정을 내려야 한다.",

            x: 30,
            y: 15,
            width: 40,
            height: 55,

            conditions: {
                flags: {
                    islandBalanceRestored: true
                }
            }
        },
        {
            id: "read_balance_record",

            type: "clue",

            clue: "island_balance_record",

            label: "균형의 원리",

            x: 73,
            y: 20,
            width: 24,
            height: 50
        }
    );
}

registerFinalContent();

import {
    registerPier
} from "./pier-content.js";

registerPier();


import {
    registerStars
} from "./stars.js";

registerStars();


import {
    registerSeventh
} from "./seventh.js";

registerSeventh();


import {
    scenes as bloomScenes
} from "./scenes.js";

import {
    registerBloom
} from "./bloom.js";

registerBloom(bloomScenes);


import {
    scenes as lanternScenes
} from "./scenes.js";

import {
    registerLanterns
} from "./lanterns.js";

registerLanterns(lanternScenes);


import {
    scenes as guardianMemoryScenes
} from "./scenes.js";

import {
    registerGuardianMemory
} from "./guardian-memory.js";

registerGuardianMemory(guardianMemoryScenes);


import {
    scenes as memoryHallScenes
} from "./scenes.js";

import {
    registerMemoryHall
} from "./memory-hall.js";

registerMemoryHall(memoryHallScenes);


import {
    scenes as keeperRoomScenes
} from "./scenes.js";

import {
    registerKeeperRoom
} from "./keeper-room.js";

registerKeeperRoom(keeperRoomScenes);


import {
    scenes as nameWallScenes
} from "./scenes.js";

import {
    registerNameWall
} from "./name-wall.js";

registerNameWall(nameWallScenes);


import {
    scenes as endingBellScenes
} from "./scenes.js";

import {
    registerBellRoom as registerEndingBellRoom
} from "./bell-room.js";

registerEndingBellRoom(endingBellScenes);


import { scenes as valleyScenes } from "./scenes.js";
import { registerValley } from "./valley-content.js";

registerValley(valleyScenes);
import { registerObservatory } from "./observatory-content.js";
registerObservatory(scenes);

import { registerWindTower } from "./wind-tower-content.js";
registerWindTower(scenes);

import { registerAncientTree } from "./ancient-tree-content.js";
registerAncientTree(scenes);

import { registerFloodgate } from "./floodgate-content.js";
registerFloodgate(scenes);

import { registerRainGarden } from "./rain-garden-content.js";
registerRainGarden(scenes);

import { registerMoonClock } from "./moon-clock-content.js";
registerMoonClock(scenes);

import { registerMemoryBridge } from "./memory-bridge-content.js";
registerMemoryBridge(scenes);

import { registerCloudWaterfall } from "./cloud-waterfall-content.js";
registerCloudWaterfall(scenes);

import { registerStarlight } from "./starlight-content.js";
registerStarlight(scenes);

import { registerFinaleExpansion } from "./finale-expansion.js";
registerFinaleExpansion(scenes);
