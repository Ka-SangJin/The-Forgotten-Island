import { syncGameAudio } from "../systems/audio-integration.js";

import { openStarlightPanel, openLastShoreMemory } from "../ui/starlight.js";
import { openCloudAltarPanel, openWaterfallPanel, openStellarReward } from "../ui/cloud-waterfall.js";
import { openMemoryBridgePanel, collectSolarSigil } from "../ui/memory-bridge.js";
import { openMoonClock, collectLunarSigil } from "../ui/moon-clock.js";
import { openRainGarden } from "../ui/rain-garden.js";
import { openFloodgatePanel } from "../ui/floodgate.js";
import { openAncientTree } from "../ui/ancient-tree.js";
import { openWindTower } from "../ui/wind-tower.js";
import { openObservatory } from "../ui/observatory.js";
import { openGreenhouse } from "../ui/greenhouse.js";
import { handleMistBridge } from "../systems/mist-bridge.js";
import { handleBellRoom } from "../ui/bell-room.js";
import { handleNameWall } from "../ui/name-wall.js";
import { handleKeeperCabinet } from "../systems/keeper-cabinet.js";
import { openMemoryHall } from "../ui/memory-hall.js";
import { openGuardianMemory } from "../ui/guardian-memory.js";
import { openLanterns } from "../ui/lanterns.js";
import { handleLakeSeed } from "../systems/bloom.js";
import { revealSeventh } from "../systems/seventh.js";
import { openStars } from "../ui/stars.js";
import { openCompass } from "../ui/compass.js";
import { unlockPier } from "../systems/pier.js";
import { openWorkshop } from "../ui/workshop.js";
import { openWater } from "../ui/water.js";
import {
    resetGameState,
    gameState
} from "./state.js";

import "../data/final-content.js";

import {
    attemptPuzzle
} from "../systems/puzzle.js";

import {
    addItem,
    getItem
} from "../systems/inventory.js";

import {
    renderInventory
} from "../ui/inventory-ui.js";

import {
    getCurrentScene,
    moveToScene
} from "../systems/scene.js";

import {
    openInspection,
    closeInspection,
    getCurrentInspection,
    isInspecting
} from "../systems/inspection.js";

import {
    renderScene,
    renderInspection,
    hideInspection,
    fadeOut,
    fadeIn
} from "../ui/renderer.js";

import {
    acquireRelic,
    hasRelic
} from "../systems/environment.js";

import {
    openRelicPanel,
    closeRelicPanel,
    isRelicPanelOpen
} from "../ui/relic-ui.js";

import { relics } from "../data/relics.js";

import {
    isHotspotVisible
} from "../systems/conditions.js";

import {
    getClue,
    discoverClue
} from "../systems/clues.js";

import {
    openNotebook,
    closeNotebook,
    isNotebookOpen
} from "../ui/notebook-ui.js";

import {
    attemptSymbolPuzzle,
    isSymbolPuzzleSolved,
    getSymbolPuzzle
} from "../systems/symbol-puzzle.js";

import {
    openSymbolPuzzle,
    closeSymbolPuzzle,
    isSymbolPuzzleOpen
} from "../ui/symbol-puzzle-ui.js";

import {
    attemptLightPuzzle,
    getLightPuzzle,
    isLightPuzzleSolved,
    canUseLightPuzzle
} from "../systems/light-puzzle.js";

import {
    openLightPuzzle,
    closeLightPuzzle,
    isLightPuzzleOpen
} from "../ui/light-puzzle-ui.js";

import {
    getCurrentAltar,
    canUseAltar,
    useAltarRelic
} from "../systems/altar.js";

import {
    renderEnvironmentHud
} from "../ui/environment-ui.js";

import {
    getBalancePuzzle,
    canUseBalancePuzzle,
    isBalancePuzzleSolved,
    attemptBalancePuzzle
} from "../systems/balance-puzzle.js";

import {
    openBalancePuzzle,
    closeBalancePuzzle,
    isBalancePuzzleOpen
} from "../ui/balance-puzzle-ui.js";

export class GameEngine {
    constructor({ showMessage }) {
        this.showMessage = showMessage;
        this.transitioning = false;
    }

    closePanels() {
        closeNotebook();
        closeRelicPanel();
        closeSymbolPuzzle();
        closeLightPuzzle();
        closeBalancePuzzle();
    }

    isPanelOpen() {
        return (
            isNotebookOpen() ||
            isRelicPanelOpen() ||
            isSymbolPuzzleOpen() ||
            isLightPuzzleOpen() || isBalancePuzzleOpen()
        );
    }

    resumeProgress(data) {
        resetGameState();

        Object.assign(gameState, data);

        closeInspection();

        hideInspection();

        this.render();
    }

    startNewGame() {
        if (this.transitioning) {
            return;
        }

        resetGameState();

        this.closePanels();

        closeInspection();
        hideInspection();

        this.render();

        this.showMessage(
            "차가운 파도 소리에 눈을 떴다. 이곳은 어디일까?",
            6000
        );
    }

    render() {
        syncGameAudio(gameState);
        const scene = getCurrentScene();

        if (!scene) {
            console.error(
                "Current scene is invalid."
            );

            return;
        }

        renderScene(
            scene,
            hotspot =>
                this.handleInteraction(hotspot)
        );

        const inspection =
            getCurrentInspection();

        if (inspection) {
            renderInspection(
                inspection,
                hotspot =>
                    this.handleInteraction(hotspot)
            );
        } else {
            hideInspection();
        }

        renderInventory();

        renderEnvironmentHud();

        this.onCheckpoint?.();
    }

    async handleInteraction(hotspot) {
        if (typeof document !== "undefined") {
            if (document.querySelector("dialog[open]")) {
                return;
            }

            const itemModal = document.getElementById(
                "item-detail-modal"
            );

            if (itemModal && !itemModal.hidden) {
                return;
            }
        }
        if (
            this.transitioning ||
            this.isPanelOpen() ||
            !isHotspotVisible(hotspot)
        ) {
            return;
        }

        if (
            hotspot.id === "final_device_restored" &&
            this.onIslandFinale
        ) {
            this.onIslandFinale();

            return;
        }

        if (hotspot.id === "forest_measure_device") {
            openWater(this);
            return;
        }

        if (hotspot.id === "heron_socket") {
            openWorkshop(this);
            return;
        }

        if (hotspot.id === "pier_lock") {
            if (unlockPier(gameState)) {
                this.render();

                this.showMessage(
                    "철문이 열렸다. 왼쪽 길을 따라 선착장으로 갈 수 있다."
                );
            } else {
                this.showMessage(
                    gameState.inventory.includes("pier_key")

                        ? "선착장 열쇠를 선택하고 자물쇠를 다시 누르자."

                        : "왜가리와 숫자 7이 새겨져 있다. 마을 장인의 공방을 찾아보자."
                );
            }

            return;
        }

        
        if (hotspot.id === "boat_lanterns") {
            openLanterns(this);
            return;
        }

        if (hotspot.id === "boat_dial") {
            openCompass(this);
            return;
        }

        if (hotspot.id === "lighthouse_light_solved") {
            openStars(this);

            return;
        }

        if (hotspot.id === "seventh_trace") {
            if (revealSeventh(gameState)) {
                this.render();

                this.showMessage(
                    "인화지 속 마지막 별 아래로 돌길이 드러났다. 왼쪽 아래를 다시 살펴보자.",
                    6500
                );
            } else {
                this.showMessage(
                    gameState.inventory.includes("star_print")

                        ? "일곱 별의 인화지를 선택하고 이 흔적에 겹쳐 보자."

                        : "여섯 점이 반원을 이룬다. 관측실의 감광지에 별자리를 옮길 수 있다면…"
                );
            }

            return;
        }

        
        if (
            hotspot.id === "inspect_cave_water" ||
            hotspot.id === "take_bloom_pearl"
        ) {
            return handleLakeSeed(
                this,
                gameState,
                hotspot.id
            );
        }

        
        if(hotspot.id==="inspect_temple_floor"){
            openGuardianMemory(this);
            return;
        }

        
        if(hotspot.id==="memory_link_device"){
            openMemoryHall(this);
            return;
        }

        
        if(hotspot.id==="keeper_cabinet"){
            return handleKeeperCabinet(
                this,
                gameState
            );
        }

        
        if(
            hotspot.id==="name_wall_surface" ||
            hotspot.id==="name_wall_tablet"
        ){
            return handleNameWall(
                this,
                hotspot.id
            );
        }

        
        if([
            "bell_gate",
            "bell_body",
            "bell_rope",
            "bell_chest"
        ].includes(hotspot.id)){
            return handleBellRoom(
                this,
                hotspot.id
            );
        }

        if (hotspot.id === "mist_bridge_mechanism") {
            return handleMistBridge(
                this,
                gameState
            );
        }

        if (hotspot.id === "greenhouse_irrigation") {
            return openGreenhouse(this);
        }

        if (hotspot.id === "greenhouse_table") {
            this.readClue("greenhouse_gardener_record");
            this.onCheckpoint?.();
            return;
        }

        if (hotspot.id === "observatory_device") {
            return openObservatory(this);
        }

        if (hotspot.id === "wind_tower_device") {
            return openWindTower(this);
        }

        if (hotspot.id === "ancient_tree_device") {
            return openAncientTree(this);
        }

        if (
            hotspot.id === "floodgate_device" ||
            hotspot.id === "floodgate_wheel"
        ) {
            return openFloodgatePanel(this);
        }

        if (hotspot.id === "rain_garden_device") {
            return openRainGarden(this);
        }

        if (hotspot.id === "moon_clock_device") {
            return openMoonClock(this);
        }

        if (hotspot.id === "claim_lunar_sigil") {
            return collectLunarSigil(this);
        }

        if (hotspot.id === "read_moon_clock_record") {
            this.readClue("moon_clock_record");
            this.onCheckpoint?.();
            return;
        }

        if (hotspot.id === "memory_bridge_device") {
            return openMemoryBridgePanel(this);
        }

        if (hotspot.id === "claim_solar_sigil") {
            return collectSolarSigil(this);
        }

        const memoryRecords = {
            read_memory_bridge_record:"memory_bridge_record",
            read_archive_resident_record:"archive_resident_record",
            read_archive_sanctuary_record:"archive_sanctuary_record",
            read_forgotten_home_diary:"forgotten_home_diary"
        };

        if (Object.hasOwn(memoryRecords,hotspot.id)) {
            this.readClue(memoryRecords[hotspot.id]);
            this.onCheckpoint?.();
            return;
        }

        if (hotspot.id === "cloud_altar_device") {
            return openCloudAltarPanel(this);
        }

        if (hotspot.id === "waterfall_chest_device") {
            return openWaterfallPanel(this);
        }

        if (hotspot.id === "claim_stellar_sigil") {
            return openStellarReward(this);
        }

        if (hotspot.id === "read_cloud_altar_record") {
            this.readClue("cloud_altar_record");
            this.onCheckpoint?.();
            return;
        }

        if (hotspot.id === "read_waterfall_record") {
            this.readClue("waterfall_record");
            this.onCheckpoint?.();
            return;
        }

        if (hotspot.id === "starlight_device") {
            return openStarlightPanel(this);
        }

        if (hotspot.id === "last_shore_memory") {
            return openLastShoreMemory(this);
        }

        if (hotspot.id === "read_starlight_record") {
            this.readClue("starlight_record");
            this.onCheckpoint?.();
            return;
        }

        if (hotspot.id === "read_last_shore_record") {
            this.readClue("last_shore_record");
            this.onCheckpoint?.();
            return;
        }

        switch (hotspot.type) {
            case "move":
                await this.move(hotspot.target);
                break;

            case "zoom":
                await this.inspect(hotspot.target);
                break;

            case "inspect":
                this.showMessage(hotspot.message);
                break;

            case "collect":
                this.collectItem(hotspot);
                break;

            case "puzzle":
                this.solvePuzzle(hotspot);
                break;

            case "collect-relics":
                this.collectRelics(hotspot);
                break;

            case "relic-device":
                this.openRelicDevice(
                    hotspot.altar
                );
                break;

            case "clue":
                this.readClue(hotspot.clue);
                break;

            case "symbol-puzzle":
                this.openSymbolDevice(
                    hotspot.puzzle
                );
                break;

            case "light-puzzle":
                this.openLightDevice(
                    hotspot.puzzle
                );
                break;

            case "balance-puzzle":
                this.openBalanceDevice(
                    hotspot.puzzle
                );
                break;

            case "flag-action":
                this.performFlagAction(hotspot);
                break;

            default:
                console.warn(
                    "Unknown interaction:",
                    hotspot.type
                );
        }
    }

    performFlagAction(hotspot) {
        if (!isHotspotVisible(hotspot)) {
            return false;
        }

        if (hotspot.effects?.flags) {
            Object.assign(
                gameState.flags,
                hotspot.effects.flags
            );
        }

        this.render();

        if (hotspot.message) {
            this.showMessage(
                hotspot.message,
                5000
            );
        }

        return true;
    }

    async transition(action, type="move") {
        if (this.transitioning) {
            return;
        }

        this.transitioning = true;

        try {
            await fadeOut(type);

            await action();
        } finally {
            try {
                await fadeIn(type);
            } finally {
                this.transitioning = false;
            }
        }
    }

    async move(sceneId) {
        await this.transition(() => {
            if (!moveToScene(sceneId)) {
                return;
            }

            this.closePanels();

            closeInspection();

            this.render();

            this.showMessage(
                getCurrentScene().description,
                5000
            );
        });
    }

    async inspect(inspectionId) {
        await this.transition(() => {
            if (!openInspection(inspectionId)) {
                return;
            }

            this.render();

            this.showMessage(
                getCurrentInspection().description
            );
        }, "inspect");
    }

    solvePuzzle(hotspot) {
        const result =
            attemptPuzzle(hotspot.puzzle);

        if (result.success) {
            this.render();
        }

        this.showMessage(
            result.message,
            result.success ? 6000 : 3500
        );
    }

    collectItem(hotspot) {
        const item = getItem(hotspot.item);

        if (!item) {
            return;
        }

        const collectedFlag =
            `collected_${hotspot.id}`;

        if (gameState.flags[collectedFlag]) {
            return;
        }

        if (!addItem(item.id)) {
            return;
        }

        gameState.flags[collectedFlag] = true;

        this.render();

        this.showMessage(
            `${item.name}을(를) 획득했다.`,
            3500
        );
    }

    collectRelics(hotspot) {
        const acquired = [];

        for (
            const relicId of
            hotspot.relics ?? []
        ) {
            if (acquireRelic(relicId)) {
                acquired.push(
                    relics[relicId].name
                );
            }
        }

        const allAcquired =
            (hotspot.relics ?? []).every(
                relicId => hasRelic(relicId)
            );

        if (
            allAcquired &&
            hotspot.effects?.flags
        ) {
            Object.assign(
                gameState.flags,
                hotspot.effects.flags
            );
        }

        this.render();

        if (acquired.length > 0) {
            this.showMessage(
                `${acquired.join(", ")}을(를) 발견했다.`,
                6000
            );
        }
    }

    openRelicDevice(altarId) {
        const id =
            altarId ??
            getCurrentAltar()?.id;

        if (!id || !canUseAltar(id)) {
            this.showMessage(
                "아직 사용할 수 없는 제단이다."
            );

            return;
        }

        this.closePanels();

        openRelicPanel(
            relicId =>
                this.useRelic(relicId, id)
        );
    }

    async useRelic(relicId, altarId) {
        const id =
            altarId ??
            getCurrentAltar()?.id;

        if (
            this.transitioning ||
            !id ||
            !canUseAltar(id) ||
            !hasRelic(relicId)
        ) {
            return;
        }

        const relic = relics[relicId];

        if (!relic) {
            return;
        }

        const currentValue =
            gameState.environment[
                relic.dimension
            ];

        if (currentValue === relic.value) {
            closeRelicPanel();

            this.showMessage(
                "이미 같은 환경이 유지되고 있다.",
                3500
            );

            return;
        }

        await this.transition(() => {
            closeRelicPanel();

            const result =
                useAltarRelic(id, relicId);

            if (result.success && result.changed) {
                closeInspection();

                this.render();
            }

            this.showMessage(
                result.message,
                6000
            );
        }, relic.dimension==="timeOfDay" ? "dayNight" : "tide");
    }

    readClue(clueId) {
        const clue = getClue(clueId);

        if (!clue) {
            console.warn(
                "Unknown clue:",
                clueId
            );

            return;
        }

        const discovered =
            discoverClue(clueId);

        this.closePanels();

        openNotebook(clueId);

        if (discovered) {
            this.showMessage(
                `새로운 기록: ${clue.title}`,
                3500
            );
        }
    }

    toggleNotebook() {
        if (
            this.transitioning ||
            isRelicPanelOpen() ||
            isSymbolPuzzleOpen() ||
            isLightPuzzleOpen() || isBalancePuzzleOpen()
        ) {
            return;
        }

        if (isNotebookOpen()) {
            closeNotebook();
        } else {
            openNotebook();
        }
    }

    handlePuzzleResult(result) {
        if (result.success) {
            this.render();

            this.showMessage(
                result.message,
                6000
            );
        }

        return result;
    }

    openSymbolDevice(puzzleId) {
        const puzzle =
            getSymbolPuzzle(puzzleId);

        if (!puzzle) {
            return;
        }

        if (isSymbolPuzzleSolved(puzzleId)) {
            this.showMessage(
                puzzle.solvedMessage
            );

            return;
        }

        this.closePanels();

        openSymbolPuzzle(
            puzzleId,
            (id, sequence) => {
                return this.handlePuzzleResult(
                    attemptSymbolPuzzle(
                        id,
                        sequence
                    )
                );
            }
        );
    }

    openLightDevice(puzzleId) {
        const puzzle =
            getLightPuzzle(puzzleId);

        if (!puzzle) {
            return;
        }

        if (isLightPuzzleSolved(puzzleId)) {
            this.showMessage(
                puzzle.solvedMessage
            );

            return;
        }

        if (!canUseLightPuzzle(puzzleId)) {
            this.showMessage(
                puzzle.lockedMessage
            );

            return;
        }

        this.closePanels();

        openLightPuzzle(
            puzzleId,
            (id, mirrors) => {
                return this.handlePuzzleResult(
                    attemptLightPuzzle(
                        id,
                        mirrors
                    )
                );
            }
        );
    }

    openBalanceDevice(puzzleId) {
        const puzzle = getBalancePuzzle(puzzleId);

        if (!puzzle) {
            return;
        }

        if (isBalancePuzzleSolved(puzzleId)) {
            this.showMessage(puzzle.solvedMessage);
            return;
        }

        if (!canUseBalancePuzzle(puzzleId)) {
            this.showMessage(puzzle.lockedMessage);
            return;
        }

        this.closePanels();

        openBalancePuzzle(
            puzzleId,
            (id, configuration) => {
                return this.handlePuzzleResult(
                    attemptBalancePuzzle(
                        id,
                        configuration
                    )
                );
            }
        );
    }

    async exitInspection() {
        if (
            !isInspecting() ||
            this.isPanelOpen()
        ) {
            return;
        }

        await this.transition(() => {
            this.closePanels();

            closeInspection();

            this.render();

            this.showMessage("");
        }, "inspect");
    }
}