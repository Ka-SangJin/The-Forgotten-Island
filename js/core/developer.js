import { gameState } from "./state.js";

import { scenes } from "../data/scenes.js";
import { items } from "../data/items.js";
import { relics } from "../data/relics.js";
import { clues } from "../data/clues.js";

import {
    moveToScene
} from "../systems/scene.js";

import {
    closeInspection
} from "../systems/inspection.js";

import {
    addItem
} from "../systems/inventory.js";

import {
    acquireRelic,
    activateRelic
} from "../systems/environment.js";

import {
    discoverClue
} from "../systems/clues.js";

import {
    attemptSymbolPuzzle
} from "../systems/symbol-puzzle.js";

import {
    attemptLightPuzzle
} from "../systems/light-puzzle.js";

import {
    closeItemDetail
} from "../ui/inventory-ui.js";

const DEV_ENABLED = true;

export function installDeveloperTools(engine) {
    if (!DEV_ENABLED) {
        return;
    }

    function canRun() {
        if (
            document.getElementById(
                "game-screen"
            ).hidden
        ) {
            console.warn(
                "Start a new game first."
            );

            return false;
        }

        if (engine.transitioning) {
            console.warn(
                "Wait for the transition."
            );

            return false;
        }

        return true;
    }

    function refresh() {
        engine.render();
    }

    function go(sceneId) {
        if (!canRun()) {
            return false;
        }

        if (!Object.hasOwn(scenes, sceneId)) {
            console.error(
                "Invalid scene:",
                sceneId
            );

            return false;
        }

        engine.closePanels();

        closeItemDetail();
        closeInspection();

        moveToScene(sceneId);

        refresh();

        console.log(
            "Moved to:",
            sceneId
        );

        return true;
    }

    function prepareVillage() {
        addItem("crowbar");

        acquireRelic("relic_sun");
        acquireRelic("relic_moon");

        Object.assign(
            gameState.flags,
            {
                wreckOpened: true,
                forestGateOpened: true,
                collected_collect_crowbar: true,
                collected_collect_stone_disc: true,
                firstRelicsAcquired: true
            }
        );

        gameState.solvedPuzzles.push(
            "wreck_planks",
            "forest_gate"
        );
    }

    function prepareLighthouse() {
        discoverClue("village_diary");
        discoverClue("archive_last_record");
        discoverClue("archive_guardian_record");
        discoverClue("village_square_symbol");

        attemptSymbolPuzzle(
            "village_lighthouse_gate",
            [
                "moon",
                "sun",
                "wave",
                "moon"
            ]
        );

        activateRelic("relic_moon");
    }

    function prepareCave() {
        attemptLightPuzzle(
            "lighthouse_light",
            {
                mirror_1: "slash",
                mirror_2: "slash",
                mirror_3: "backslash"
            }
        );

        discoverClue("lighthouse_signal");
    }

    function prepareTide() {
        discoverClue("cave_crystal_record");
        discoverClue("cave_water_record");

        attemptSymbolPuzzle(
            "cave_tide_device",
            [
                "moon",
                "wave",
                "sun",
                "wave"
            ]
        );

        acquireRelic("relic_high_tide");
        acquireRelic("relic_low_tide");

        gameState.flags.tideRelicsAcquired = true;
    }

    window.dev = {
        help() {
            console.table([
                {
                    command: "dev.scenes()",
                    description: "지역 목록"
                },
                {
                    command: 'dev.go("cave_03")',
                    description: "지역 이동"
                },
                {
                    command: "dev.items()",
                    description: "아이템 목록"
                },
                {
                    command: 'dev.give("crowbar")',
                    description: "아이템 지급"
                },
                {
                    command: "dev.relics()",
                    description: "유물 목록"
                },
                {
                    command: 'dev.relic("relic_moon")',
                    description: "유물 지급"
                },
                {
                    command: 'dev.time("night")',
                    description: "낮과 밤 변경"
                },
                {
                    command: 'dev.tide("low")',
                    description: "조수 변경"
                },
                {
                    command: "dev.clues()",
                    description: "단서 목록"
                },
                {
                    command: 'dev.clue("village_diary")',
                    description: "단서 지급"
                },
                {
                    command: 'dev.flag("caveUnlocked", true)',
                    description: "상태 변경"
                },
                {
                    command: "dev.state()",
                    description: "게임 상태"
                },
                {
                    command: 'dev.checkpoint("village")',
                    description: "마을 테스트"
                },
                {
                    command: 'dev.checkpoint("lighthouse")',
                    description: "등대 테스트"
                },
                {
                    command: 'dev.checkpoint("cave")',
                    description: "수정 동굴 테스트"
                },
                {
                    command: 'dev.checkpoint("tide")',
                    description: "유물 4개 획득 상태"
                }
            ]);
        },

        scenes() {
            console.table(
                Object.values(scenes).map(
                    scene => ({
                        id: scene.id,
                        name: scene.name,
                        region: scene.region
                    })
                )
            );
        },

        items() {
            console.table(
                Object.values(items).map(
                    item => ({
                        id: item.id,
                        name: item.name
                    })
                )
            );
        },

        relics() {
            console.table(
                Object.values(relics).map(
                    relic => ({
                        id: relic.id,
                        name: relic.name
                    })
                )
            );
        },

        clues() {
            console.table(
                Object.values(clues).map(
                    clue => ({
                        id: clue.id,
                        title: clue.title
                    })
                )
            );
        },

        go,

        give(itemId) {
            if (!canRun()) {
                return false;
            }

            const result = addItem(itemId);

            refresh();

            return result;
        },

        relic(relicId) {
            if (!canRun()) {
                return false;
            }

            const result =
                acquireRelic(relicId);

            refresh();

            return result;
        },

        time(value) {
            if (!canRun()) {
                return false;
            }

            if (
                value !== "day" &&
                value !== "night"
            ) {
                return false;
            }

            engine.closePanels();

            gameState.environment.timeOfDay =
                value;

            refresh();

            return true;
        },

        tide(value) {
            if (!canRun()) {
                return false;
            }

            if (
                value !== "high" &&
                value !== "low"
            ) {
                return false;
            }

            engine.closePanels();

            gameState.environment.tide =
                value;

            refresh();

            return true;
        },

        clue(clueId) {
            if (!canRun()) {
                return false;
            }

            return discoverClue(clueId);
        },

        flag(name, value = true) {
            if (!canRun()) {
                return false;
            }

            if (
                typeof name !== "string" ||
                typeof value !== "boolean" ||
                [
                    "__proto__",
                    "constructor",
                    "prototype"
                ].includes(name)
            ) {
                return false;
            }

            engine.closePanels();

            gameState.flags[name] = value;

            refresh();

            return true;
        },

        state() {
            const snapshot =
                structuredClone(gameState);

            console.log(snapshot);

            return snapshot;
        },

        checkpoint(name) {
            if (!canRun()) {
                return false;
            }

            const checkpoints = [
                "village",
                "lighthouse",
                "cave",
                "tide"
            ];

            if (!checkpoints.includes(name)) {
                console.warn(
                    "Available checkpoints:",
                    checkpoints.join(", ")
                );

                return false;
            }

            closeItemDetail();

            engine.startNewGame();

            prepareVillage();

            if (name === "village") {
                return go("village_01");
            }

            prepareLighthouse();

            if (name === "lighthouse") {
                return go("lighthouse_01");
            }

            prepareCave();

            if (name === "cave") {
                return go("cave_01");
            }

            prepareTide();

            return go("temple_01");
        }
    };

    console.log(
        "Developer tools enabled. Type dev.help()"
    );
}