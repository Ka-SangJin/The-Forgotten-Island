import {
    normalizePreferences,
    readPreferences,
    writePreferences
} from "../systems/audio-preferences.js";

import { islandAudio,clampVolume } from "../systems/audio.js";
import { gameState } from "../core/state.js";

const storageKey = "forgotten-island-audio-v1";

export function normalizeAudioSettings(value={}) {
    return normalizePreferences(value);
}

export function loadAudioSettings() {
    return readPreferences() ??
        normalizePreferences();
}

export function saveAudioSettings(value) {
    return writePreferences(value);
}

export function applyAudioSettings(value) {
    const settings = normalizeAudioSettings(value);

    if (gameState.settings) {
        for (const key of [
            "musicVolume",
            "ambienceVolume",
            "effectsVolume"
        ]) {
            gameState.settings[key] = settings[key];
        }
    }

    islandAudio.setSettings(settings);
    islandAudio.setMuted(settings.muted);

    return settings;
}

export function openAudioSettings() {
    if (typeof document==="undefined") return false;

    if (document.getElementById("island-audio-dialog")) {
        return false;
    }

    let settings = normalizeAudioSettings({
        ...gameState.settings,
        muted:islandAudio.muted
    });

    const dialog = document.createElement("dialog");

    dialog.id = "island-audio-dialog";

    dialog.innerHTML = `
        <style>
            #island-audio-dialog {
                width:min(420px,90vw);
                box-sizing:border-box;
                padding:24px;
                border:1px solid #8d9b96;
                border-radius:16px;
                background:#152326;
                color:#e7ece8;
                font-family:inherit;
            }
            #island-audio-dialog::backdrop {
                background:rgba(0,0,0,.65);
            }
            #island-audio-dialog h2 {
                margin:0 0 20px;
            }
            #island-audio-dialog label {
                display:block;
                margin:18px 0;
            }
            #island-audio-dialog input[type=range] {
                display:block;
                width:100%;
                accent-color:#a5c8bc;
            }
            #island-audio-dialog output {
                float:right;
            }
            #island-audio-dialog button {
                padding:10px 15px;
                border:1px solid #81938d;
                border-radius:8px;
                color:inherit;
                background:#263b3e;
                cursor:pointer;
            }
            #island-audio-dialog .audio-actions {
                display:flex;
                justify-content:space-between;
                gap:12px;
            }
        </style>

        <h2>사운드 설정</h2>

        <label>
            배경음악
            <output data-value="musicVolume"></output>
            <input type="range"
                data-volume="musicVolume"
                min="0" max="100" step="1">
        </label>

        <label>
            환경음
            <output data-value="ambienceVolume"></output>
            <input type="range"
                data-volume="ambienceVolume"
                min="0" max="100" step="1">
        </label>

        <label>
            효과음
            <output data-value="effectsVolume"></output>
            <input type="range"
                data-volume="effectsVolume"
                min="0" max="100" step="1">
        </label>

        <label>
            <input type="checkbox" data-mute>
            전체 음소거
        </label>

        <div class="audio-actions">
            <button type="button" data-reset>
                기본값
            </button>
            <button type="button" data-close>
                닫기
            </button>
        </div>
    `;

    function render() {
        for (const input of dialog.querySelectorAll(
            "[data-volume]"
        )) {
            const key = input.dataset.volume;
            const value = Math.round(settings[key]*100);

            input.value = value;

            dialog.querySelector(
                '[data-value="'+key+'"]'
            ).textContent = value+"%";
        }

        dialog.querySelector(
            "[data-mute]"
        ).checked = settings.muted;
    }

    function update() {
        settings = applyAudioSettings(settings);
        saveAudioSettings(settings);
        render();
    }

    for (const input of dialog.querySelectorAll(
        "[data-volume]"
    )) {
        input.addEventListener("input",()=>{
            settings[input.dataset.volume] =
                Number(input.value)/100;

            update();
        });

        input.addEventListener("change",()=>{
            if (
                input.dataset.volume==="effectsVolume"
            ) {
                islandAudio.play("click");
            }
        });
    }

    dialog.querySelector("[data-mute]")
        .addEventListener("change",event=>{
            settings.muted = event.target.checked;
            update();
        });

    dialog.querySelector("[data-reset]")
        .addEventListener("click",()=>{
            settings = normalizeAudioSettings();
            update();
        });

    dialog.querySelector("[data-close]")
        .addEventListener("click",()=>{
            dialog.close();
        });

    dialog.addEventListener("close",()=>{
        dialog.remove();
    },{once:true});

    document.body.append(dialog);

    render();
    dialog.showModal();

    return true;
}

export function installAudioSettings() {
    if (typeof document==="undefined") return false;

    if (document.getElementById("island-audio-button")) {
        return false;
    }

    applyAudioSettings(loadAudioSettings());

    const button = document.createElement("button");

    button.id = "island-audio-button";
    button.type = "button";
    button.textContent = "♪";
    button.title = "사운드 설정";
    button.setAttribute("aria-label","사운드 설정");

    Object.assign(button.style,{
        position:"fixed",
        right:"max(12px, env(safe-area-inset-right))",
        bottom:"max(12px, env(safe-area-inset-bottom))",
        zIndex:"100",
        width:"44px",
        height:"44px",
        borderRadius:"50%",
        border:"1px solid #a5b6b0",
        background:"rgba(21,35,38,.9)",
        color:"#e7ece8",
        fontSize:"24px",
        cursor:"pointer"
    });

    button.addEventListener("click",()=>{
        void islandAudio.unlock();
        openAudioSettings();
    });

    document.body.append(button);

    return true;
}