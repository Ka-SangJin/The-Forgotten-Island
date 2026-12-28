import { gameState } from "../core/state.js";

export function registerWindTower(scenes) {
    const observatory = scenes.valley_observatory;

    if (!observatory) {
        throw Error("Observatory scene missing");
    }

    if (scenes.wind_tower) return;

    const path = observatory.hotspots.find(
        h => h.id === "observatory_wind_path"
    );

    if (!path) {
        throw Error("Observatory wind path missing");
    }

    Object.assign(path, {
        type: "move",
        target: "wind_tower",
        label: "바람의 탑으로",
        direction: "right"
    });

    delete path.message;

    scenes.wind_tower = {
        id: "wind_tower",
        region: "forest",
        name: "바람의 탑",
        placeholder: "forest",

        background:
            "./assets/backgrounds/wind-tower/wind_tower.webp",

        get description() {
            return gameState.flags.windTowerSolved
                ? "네 개의 종이 바람에 맞춰 조용히 울린다."
                : "오래된 종과 풍향 장치가 침묵하고 있다.";
        },

        hotspots: [
            {
                id: "read_wind_keeper_record",
                type: "clue",
                clue: "wind_keeper_record",
                label: "바람지기의 기록",
                x: 5, y: 22, width: 23, height: 45
            },
            {
                id: "wind_tower_device",
                type: "inspect",
                label: "풍향 조절 장치",
                message: "네 개의 방향 조절기가 있다.",
                x: 30, y: 32, width: 40, height: 42,
                conditions: {
                    flags: { windTowerSolved: false }
                }
            },
            {
                id: "wind_tower_bells",
                type: "inspect",
                label: "오래된 종",
                message: "네 종의 소리가 하나로 어우러진다.",
                x: 30, y: 5, width: 40, height: 25,
                conditions: {
                    flags: { windTowerSolved: true }
                }
            },
            {
                id: "collect_lost_bronze_gear",
                type: "collect",
                item: "lost_bronze_gear",
                label: "청동 톱니바퀴",
                x: 73, y: 55, width: 24, height: 24,
                conditions: {
                    flags: { windTowerSolved: true }
                }
            },
            {
                id: "leave_wind_tower",
                type: "move",
                target: "valley_observatory",
                label: "계곡 전망대로 돌아가기",
                direction: "back",
                x: 37, y: 82, width: 26, height: 17
            }
        ]
    };
}