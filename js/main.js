import {
    installMobileTouch
} from "./ui/mobile-touch.js";

import {
    installMobileLayout
} from "./ui/mobile-layout.js";

import {
    transitionScreen,
    isScreenTransitioning
} from "./systems/transitions.js";

import {
    waitForBackground
} from "./ui/renderer.js";

import {
    installTitleUI,
    prepareTitleAudio
} from "./ui/title-ui.js";

import {
    unlockEnding
} from "./systems/ending-collection.js";

import {
    audioIntegration
} from "./systems/audio-integration.js";

import { installAudioSettings } from "./ui/audio-settings.js";

import { installGameAudio } from "./systems/audio-integration.js";

import { mountHints } from "./ui/hint-ui.js";
import { mountIslandMap } from "./ui/island-map-ui.js";
import {
    createStore
} from "./systems/save.js";

const resumeBtn =
    document.getElementById("continue-button");

let islandSave;
let playing = false;
let warned = false;

function saveWarning(error) {
    console.warn(error);

    if (!warned) {
        alert(
            "저장소를 사용할 수 없습니다. 진행이 저장되지 않을 수 있습니다."
        );
    }

    warned = true;
}

function checkpoint() {
    if (!islandSave || !playing) {
        return;
    }

    try {
        islandSave.save(finaleState);

        resumeBtn.disabled = false;

    } catch (error) {
        saveWarning(error);
    }
}

function setupSaves() {
    try {
        islandSave = createStore(
            window.localStorage
        );

        resumeBtn.disabled =
            !islandSave.load();

        if (
            resumeBtn.disabled &&
            islandSave.exists()
        ) {
            alert(
                "기존 저장을 읽을 수 없습니다. 새 게임 시작 전 확인해 주세요."
            );
        }

    } catch (error) {
        saveWarning(error);
        return;
    }

    engine.onCheckpoint = checkpoint;

    window.addEventListener(
        "pagehide",
        checkpoint
    );

    document.addEventListener(
        "visibilitychange",
        () => {
            if (document.hidden) {
                checkpoint();
            }
        }
    );

    resumeBtn.addEventListener("click", async () => {
        if (engine.transitioning || playing || isScreenTransitioning()) {
            return;
        }

        let data;

        try {
            data = islandSave.load();

        } catch (error) {
            saveWarning(error);
            return;
        }

        if (!data) {
            alert("불러올 수 있는 저장 데이터가 없습니다.");
            return;
        }

        await transitionScreen(async()=>{
        closeItemDetail();

        engine.closePanels();

        titleScreen.hidden = true;
        gameScreen.hidden = false;

        audioIntegration.reset();

        for (const id of data.flags?.completedEndings ?? []) {
            unlockEnding(id);
        }

        engine.resumeProgress(data);

        playing = true;

        showMessage("지난 탐험을 이어갑니다.");
            await waitForBackground();
        },"start");
    });
}

import {
    gameState as finaleState
} from "./core/state.js";

import {
    canChooseEnding
} from "./systems/finale-rule.js";

import {
    openFinale as showIslandFinale
} from "./ui/island-finale.js";

import { GameEngine } from "./core/engine.js";

import {
    installDeveloperTools
} from "./core/developer.js";

import {
    toggleDebugMode
} from "./ui/renderer.js";

import {
    isInspecting
} from "./systems/inspection.js";

import {
    renderInventory,
    openSelectedItemDetail,
    closeItemDetail,
    isItemDetailOpen
} from "./ui/inventory-ui.js";

import {
    getSelectedItem,
    deselectItem
} from "./systems/inventory.js";

const titleScreen =
    document.getElementById("title-screen");

const gameScreen =
    document.getElementById("game-screen");

const newGameButton =
    document.getElementById("new-game-button");

const menuButton =
    document.getElementById("menu-button");

const debugButton =
    document.getElementById("debug-button");

const closeInspectionButton =
    document.getElementById("close-inspection-button");

const inspectItemButton =
    document.getElementById("inspect-item-button");

const closeItemDetailButton =
    document.getElementById("close-item-detail-button");

const message =
    document.getElementById("message");

let messageTimer = null;

function showMessage(text, duration = 5000) {
    clearTimeout(messageTimer);

    message.textContent = text;

    if (!text) {
        return;
    }

    messageTimer = setTimeout(() => {
        message.textContent = "";
    }, duration);
}

const engine = new GameEngine({
    showMessage
});

async function startNewGame() {
    if (engine.transitioning || playing || isScreenTransitioning()) {
        return;
    }

    try {
        if (
            islandSave?.exists() &&
            !confirm("기존 진행을 덮어쓰고 새 게임을 시작할까요?")
        ) {
            return;
        }

    } catch (error) {
        saveWarning(error);
    }

    await transitionScreen(async()=>{
        playing = true;

        closeItemDetail();

        engine.closePanels();

        titleScreen.hidden = true;
        gameScreen.hidden = false;

        audioIntegration.reset();

        engine.startNewGame();

        await waitForBackground();
    },"start");
}

async function returnToTitle() {
    if (
        engine.transitioning ||
        isScreenTransitioning()
    ) return;

    await transitionScreen(async()=>{
        closeItemDetail();

        engine.closePanels();

        clearTimeout(messageTimer);

        message.textContent = "";

        checkpoint();
        playing = false;

        gameScreen.hidden = true;
        titleScreen.hidden = false;

        prepareTitleAudio();
    },"title");
}

function handleDebugToggle() {
    const enabled = toggleDebugMode();

    debugButton.setAttribute(
        "aria-pressed",
        String(enabled)
    );

    debugButton.textContent =
        enabled ? "DEV ON" : "DEV OFF";
}

function toggleNotebook() {
    if (
        gameScreen.hidden ||
        isItemDetailOpen()
    ) {
        return;
    }

    engine.toggleNotebook();
}

function initializeNotebookButton() {
    if (
        document.getElementById("notebook-button")
    ) {
        return;
    }

    const button =
        document.createElement("button");

    button.id = "notebook-button";

    button.type = "button";

    button.textContent = "기록";

    button.title = "탐험 기록 (J)";

    button.className = menuButton.className;

    button.addEventListener(
        "click",
        toggleNotebook
    );

    menuButton.before(button);
}

function handleKeyboard(event) {
    if (document.querySelector("dialog[open]")) {
        return;
    }

    if (
        event.target?.matches?.(
            "input,textarea,select,[contenteditable=true]"
        )
    ) {
        return;
    }
    if (isScreenTransitioning()) return;
    if (
        gameScreen.hidden ||
        engine.transitioning
    ) {
        return;
    }

    if (event.key === "Escape") {
        if (engine.isPanelOpen()) {
            engine.closePanels();

        } else if (isItemDetailOpen()) {
            closeItemDetail();

        } else if (getSelectedItem()) {
            deselectItem();

            renderInventory();

        } else if (isInspecting()) {
            engine.exitInspection();

        } else {
            returnToTitle();
        }

        return;
    }

    if (
        event.key.toLowerCase() === "j" &&
        !event.repeat
    ) {
        toggleNotebook();

        return;
    }

    if (
        event.key.toLowerCase() === "h" &&
        !event.repeat &&
        !isItemDetailOpen() &&
        !engine.isPanelOpen()
    ) {
        handleDebugToggle();
    }
}

function initializeGame() {
    setupSaves();

    engine.onIslandFinale = () => {
        if (
            gameScreen.hidden ||
            engine.transitioning ||
            engine.isPanelOpen() ||
            isInspecting() ||
            isItemDetailOpen() ||
            !canChooseEnding(finaleState)
        ) {
            return;
        }

        showIslandFinale({
            clues: finaleState.discoveredClues,

            onFinish(id) {
                unlockEnding(id);
                try {
                    islandSave?.finish(id);

                } catch (error) {
                    saveWarning(error);
                }

                finaleState.flags["ending_" + id] =
                    true;

                returnToTitle();
            }
        });
    };

    renderInventory();

    initializeNotebookButton();

    document.addEventListener(
        "island:crafted",
        checkpoint
    );

    mountHints(
        menuButton,

        () =>
            gameScreen.hidden ||
            engine.transitioning ||
            engine.isPanelOpen() ||
            isItemDetailOpen() ||
            isInspecting() ||
            !!document.querySelector("dialog[open]")
    );

    mountIslandMap(
        menuButton,

        () =>
            gameScreen.hidden ||
            engine.transitioning ||
            engine.isPanelOpen() ||
            isItemDetailOpen() ||
            isInspecting() ||
            !!document.querySelector("dialog[open]")
    );

    newGameButton.addEventListener(
        "click",
        startNewGame
    );

    menuButton.addEventListener(
        "click",
        returnToTitle
    );

    debugButton.addEventListener(
        "click",
        handleDebugToggle
    );

    closeInspectionButton.addEventListener(
        "click",
        () => engine.exitInspection()
    );

    inspectItemButton.addEventListener(
        "click",
        () => {
            if (!engine.isPanelOpen()) {
                openSelectedItemDetail();
            }
        }
    );

    closeItemDetailButton.addEventListener(
        "click",
        closeItemDetail
    );

    document.addEventListener(
        "keydown",
        handleKeyboard
    );

    installDeveloperTools(engine);

    debugButton.textContent = "DEV OFF";
    debugButton.setAttribute("aria-pressed","false");

    console.log("================================");
    console.log("The Forgotten Island");
    console.log("Version 0.9.0");
    console.log("Inventory initialized");
    console.log("Relic system initialized");
    console.log("Clue system initialized");
    console.log("Notebook initialized");
    console.log("Symbol puzzle initialized");
    console.log("Light puzzle initialized");
    console.log("Cave content initialized");
    console.log("Garden content initialized");
    console.log("Altar system initialized");
    console.log("Sunken temple initialized");
    console.log("Balance puzzle initialized");
    console.log("Developer tools initialized");
    console.log("================================");
}

initializeGame();

installGameAudio();

installAudioSettings();
installTitleUI();

installMobileLayout();

installMobileTouch();
