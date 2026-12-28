import { openAudioSettings } from "./audio-settings.js";

import {
    getCollectionView,
    unlockEnding
} from "../systems/ending-collection.js";

import {
    audioIntegration
} from "../systems/audio-integration.js";

import { gameState } from "../core/state.js";

function createDialog(title) {
    if (document.querySelector("dialog[open]")) {
        return null;
    }

    const dialog = document.createElement("dialog");

    dialog.className = "release-dialog";

    const header = document.createElement("div");
    header.className = "release-dialog-header";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "닫기";

    close.addEventListener("click",()=>{
        dialog.close();
    });

    header.append(heading,close);
    dialog.append(header);

    dialog.addEventListener("close",()=>{
        dialog.remove();
    },{once:true});

    return dialog;
}

function showDialog(dialog) {
    document.body.append(dialog);
    dialog.showModal();
}

export function openEndingCollection() {
    const dialog = createDialog("엔딩 기록");

    if (!dialog) return false;

    const entries = getCollectionView();

    const count = entries.filter(
        e=>e.unlocked
    ).length;

    const progress = document.createElement("p");

    progress.textContent =
        "발견한 엔딩 "+count+" / "+entries.length;

    dialog.append(progress);

    const grid = document.createElement("div");

    grid.className = "release-ending-grid";

    for (const entry of entries) {
        const card = document.createElement("article");

        card.className = "release-ending-card";

        if (entry.unlocked) {
            const image = document.createElement("img");

            image.src = entry.image;
            image.alt = entry.title;

            card.append(image);
        } else {
            const locked = document.createElement("div");

            locked.className = "release-ending-locked";
            locked.textContent = "?";

            card.append(locked);
        }

        const info = document.createElement("div");
        info.className = "release-ending-info";

        const label = document.createElement("small");
        label.textContent = entry.label;

        const heading = document.createElement("h3");
        heading.textContent = entry.title;

        info.append(label,heading);
        card.append(info);
        grid.append(card);
    }

    dialog.append(grid);

    showDialog(dialog);

    return true;
}

export function openCredits() {
    const dialog = createDialog("제작진");

    if (!dialog) return false;

    dialog.innerHTML += `
        <img class="release-credits-art"
            src="./assets/endings/credits_background.webp"
            alt="잊혀진 섬">

        <section class="release-credit-section">
            <h3>THE FORGOTTEN ISLAND</h3>
            <p>잊혀진 섬</p>
            <p>미스터리 퍼즐 어드벤처</p>
        </section>

        <section class="release-credit-section">
            <h3>CREATED BY</h3>
            <p>Ka-SangJin</p>
        </section>

        <section class="release-credit-section">
            <h3>DEVELOPMENT</h3>
            <p>기획 · 스토리 · 퍼즐 · 프로그래밍</p>
            <p>AI-assisted development with ChatGPT</p>
        </section>

        <section class="release-credit-section">
            <h3>ART & AUDIO</h3>
            <p>AI-assisted artwork with Gemini</p>
            <p>Procedural audio · Web Audio API</p>
        </section>

        <section class="release-credit-section">
            <p>섬의 기억을 찾아주셔서 감사합니다.</p>
        </section>
    `;

    // innerHTML updates recreate the header button.
    dialog.querySelector("button")
        .addEventListener("click",()=>{
            dialog.close();
        });

    showDialog(dialog);

    return true;
}

export function prepareTitleAudio() {
    audioIntegration.reset();

    audioIntegration.sync({
        currentScene:"title",
        environment:{
            timeOfDay:"day",
            tide:"low"
        },
        settings:gameState.settings,
        inventory:[],
        discoveredClues:[],
        solvedPuzzles:[],
        flags:{}
    });
}

export function installTitleUI() {
    const settings = document.getElementById(
        "settings-button"
    );

    if (!settings || settings.dataset.releaseReady) {
        return false;
    }

    settings.dataset.releaseReady = "true";
    settings.disabled = false;

    settings.addEventListener(
        "click",openAudioSettings
    );

    const menu = document.querySelector(
        "#title-screen .menu-buttons"
    );

    for (const [id,label,action] of [
        [
            "ending-collection-button",
            "엔딩 기록",
            openEndingCollection
        ],
        [
            "credits-button",
            "제작진",
            openCredits
        ]
    ]) {
        if (document.getElementById(id)) continue;

        const button = document.createElement("button");

        button.id = id;
        button.type = "button";
        button.textContent = label;

        button.addEventListener("click",action);

        menu.append(button);
    }

    const flags = gameState.flags ?? {};

    for (const id of flags.completedEndings ?? []) {
        unlockEnding(id);
    }

    prepareTitleAudio();

    return true;
}