import { gameState } from "../core/state.js";

import {
    getReflector,
    getAttunedSigils,
    attuneCloudSigil,
    canOperateCloud,
    turnReflector,
    resetReflector,
    traceLight,
    activateCloudAltar,
    reflectorNames,
    chestSymbols,
    getChestSequence,
    canOperateChest,
    pressChestSymbol,
    undoChestSymbol,
    resetChest,
    openWaterfallChest,
    claimStellarSigil
} from "../systems/cloud-waterfall.js";

const glyphs = {
    mountain:"▲",
    tree:"♧",
    waterfall:"≋",
    moon:"☾"
};

const names = {
    mountain:"산",
    tree:"나무",
    waterfall:"폭포",
    moon:"달"
};

function createDialog(id,title,content) {
    const d = document.createElement("dialog");

    d.id = id;
    d.setAttribute("aria-label",title);

    d.innerHTML = `
        <style>
        #${id}::backdrop {
            background:#07151de8;
            backdrop-filter:blur(5px);
        }

        #${id} {
            box-sizing:border-box;
            width:min(94vw,740px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #c2ae80;
            border-radius:16px;
            color:#edf0e8;
            background:radial-gradient(
                ellipse at top,#344b58,#101b24
            );
            text-align:center;
        }

        #${id} img {
            width:100%;
            max-height:27dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #${id} button {
            font:inherit;
            color:#edf0e8;
            background:#2d4653;
            border:1px solid #c2ae80;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #${id} button:disabled {
            opacity:.45;
            cursor:default;
        }

        #${id} .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }

        #${id} .status {
            min-height:42px;
            color:#c8e2e7;
        }

        #${id} .slots,
        #${id} .symbols {
            display:grid;
            grid-template-columns:repeat(4,minmax(0,1fr));
            gap:8px;
            margin:14px auto;
            max-width:540px;
        }

        #${id} .slot {
            display:grid;
            place-items:center;
            aspect-ratio:1.5;
            border:1px solid #8c9a9b;
            border-radius:8px;
            background:#142b36;
            font-size:clamp(24px,7vw,42px);
        }

        #${id} .glyph {
            display:block;
            font-size:clamp(24px,7vw,42px);
            color:#e6ca87;
        }
        </style>

        <h2>${title}</h2>
        ${content}
    `;

    d.addEventListener("keydown",e => {
        e.stopPropagation();

        if (e.key === "Escape") {
            e.preventDefault();
            d.close();
        }
    });

    d.addEventListener("close",() => d.remove(),{
        once:true
    });

    d.querySelector(".close")?.addEventListener(
        "click",() => d.close()
    );

    document.body.appendChild(d);

    return d;
}

function checkpoint(engine) {
    engine.onCheckpoint?.();
}

function blocked(engine) {
    return engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]");
}

export function openCloudAltarPanel(engine) {
    const s = gameState;

    if (
        blocked(engine) ||
        s.currentScene !== "cloud_altar" ||
        s.flags.cloudAltarActivated
    ) return;

    if (getAttunedSigils(s).length < 2) {
        if (attuneCloudSigil(s)) {
            engine.render();
            checkpoint(engine);
        }

        if (getAttunedSigils(s).length < 2) {
            const attuned = getAttunedSigils(s);

            const next = attuned.includes("solar_sigil")
                ? "달의 인장"
                : "태양의 인장";

            engine.showMessage(
                `${next}을 선택하고 제단을 조사하자.`
            );

            return;
        }
    }

    if (s.environment.timeOfDay !== "day") {
        engine.showMessage(
            "두 인장이 공명하지만 반사경에는 햇빛이 필요하다."
        );
        return;
    }

    if (!canOperateCloud(s)) return;

    const d = createDialog(
        "cloud-altar-dialog",
        "구름 제단",
        `
        <img
            src="./assets/backgrounds/cloud-altar/cloud_altar.webp"
            alt="구름 위의 빛 반사 제단"
        >

        <p>태양과 달의 인장이 공명한다. 빛을 올바른 방향으로 보내자.</p>

        <svg viewBox="0 0 240 220"
             style="width:min(70vw,280px);display:block;margin:auto">

            <circle cx="120" cy="110" r="88"
                    fill="#142733"
                    stroke="#bba67a"
                    stroke-width="2"/>

            <circle cx="120" cy="110" r="65"
                    fill="none"
                    stroke="#617780"
                    stroke-dasharray="3 6"/>

            <g class="compass-labels"></g>

            <line x1="120" y1="25" x2="120" y2="110"
                  stroke="#ffe5a0"
                  stroke-width="4"/>

            <line class="beam"
                  x1="120" y1="110"
                  x2="120" y2="30"
                  stroke="#e6ca87"
                  stroke-width="5"
                  stroke-linecap="round"/>

            <circle cx="120" cy="110" r="16"
                    fill="#a8c5cc"
                    stroke="#f1e1b4"
                    stroke-width="3"/>

            <circle cx="182" cy="172" r="8"
                    fill="#d5b96f"
                    stroke="#fff0c0"
                    stroke-width="2"/>
        </svg>

        <button type="button" class="rotate">
            반사경 회전
        </button>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">제단 작동</button>
            <button type="button" class="close">닫기</button>
        </div>
        `
    );

    const status = d.querySelector(".status");
    const beam = d.querySelector(".beam");
    const labels = d.querySelector(".compass-labels");

    reflectorNames.forEach((name,i) => {
        const angle = i*Math.PI/4;

        const t = document.createElementNS(
            "http://www.w3.org/2000/svg","text"
        );

        t.setAttribute("x",120+101*Math.sin(angle));
        t.setAttribute("y",114-101*Math.cos(angle));
        t.setAttribute("text-anchor","middle");
        t.setAttribute("font-size","11");
        t.setAttribute("fill","#e5e7e1");
        t.textContent = name;

        labels.appendChild(t);
    });

    function render() {
        const value = getReflector(s);
        const angle = value*Math.PI/4;

        beam.setAttribute(
            "x2",120+88*Math.sin(angle)
        );

        beam.setAttribute(
            "y2",110-88*Math.cos(angle)
        );

        beam.setAttribute(
            "stroke",
            traceLight(value) ? "#fff0a8" : "#b7c4ce"
        );

        status.textContent =
            `현재 반사 방향: ${reflectorNames[value]}`;
    }

    d.querySelector(".rotate").onclick = () => {
        if (gameState !== s) return;

        if (turnReflector(s)) {
            render();
            checkpoint(engine);
        }
    };

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetReflector(s)) {
            render();
            checkpoint(engine);
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!activateCloudAltar(s)) {
            status.textContent =
                "빛이 올바른 위치에 도달하지 못했다.";
            return;
        }

        d.close();
        engine.render();
        checkpoint(engine);

        engine.showMessage(
            "황금빛이 구름을 가르고 산 아래의 숨겨진 폭포를 비춘다.",
            7500
        );
    };

    render();
    d.showModal();
}

export function openWaterfallPanel(engine) {
    const s = gameState;

    if (blocked(engine) || !canOperateChest(s)) return;

    const d = createDialog(
        "waterfall-chest-dialog",
        "폭포의 봉인된 상자",
        `
        <img
            src="./assets/backgrounds/waterfall/waterfall_chest_detail.webp"
            alt="네 문양이 새겨진 오래된 상자"
        >

        <p>두루마리에 기록된 물의 여정을 기억하자.</p>

        <div class="slots"></div>
        <div class="symbols"></div>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="undo">되돌리기</button>
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">상자 열기</button>
            <button type="button" class="close">닫기</button>
        </div>
        `
    );

    const slots = d.querySelector(".slots");
    const buttons = d.querySelector(".symbols");
    const status = d.querySelector(".status");

    function render() {
        const values = getChestSequence(s);

        slots.replaceChildren();

        for (let i=0;i<4;i++) {
            const slot = document.createElement("div");

            slot.className = "slot";
            slot.textContent = values[i]
                ? glyphs[values[i]]
                : "·";

            slot.setAttribute(
                "aria-label",
                values[i] ? names[values[i]] : "빈 문양"
            );

            slots.appendChild(slot);
        }

        buttons.querySelectorAll("button").forEach(
            button => button.disabled = values.length >= 4
        );

        d.querySelector(".undo").disabled =
            values.length === 0;

        status.textContent =
            `${values.length}/4개의 문양이 입력되었다.`;
    }

    for (const symbol of chestSymbols) {
        const button = document.createElement("button");

        button.type = "button";

        button.innerHTML = `
            <span class="glyph">${glyphs[symbol]}</span>
            ${names[symbol]}
        `;

        button.onclick = () => {
            if (gameState !== s) return;

            if (pressChestSymbol(s,symbol)) {
                render();
                checkpoint(engine);
            }
        };

        buttons.appendChild(button);
    }

    d.querySelector(".undo").onclick = () => {
        if (gameState !== s) return;

        if (undoChestSymbol(s)) {
            render();
            checkpoint(engine);
        }
    };

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetChest(s)) {
            render();
            checkpoint(engine);
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!openWaterfallChest(s)) {
            status.textContent =
                "문양의 순서가 올바르지 않다.";
            return;
        }

        d.close();
        engine.render();
        checkpoint(engine);

        engine.showMessage(
            "상자의 봉인이 풀렸다. 안에서 별빛이 흘러나온다.",
            6500
        );
    };

    render();
    d.showModal();
}

export function openStellarReward(engine) {
    const s = gameState;

    if (
        blocked(engine) ||
        s.currentScene !== "waterfall_hideout" ||
        !s.flags.waterfallChestOpened ||
        s.flags.stellarSigilClaimed
    ) return;

    const d = createDialog(
        "stellar-reward-dialog",
        "별의 인장",
        `
        <img
            src="./assets/backgrounds/waterfall/waterfall_chest_open.webp"
            alt="별의 인장이 들어 있는 열린 상자"
        >

        <p>상자 안에 푸른 별빛을 머금은 인장이 놓여 있다.</p>

        <img
            src="./assets/items/stellar_sigil.webp"
            alt="별의 인장"
            style="max-width:130px;max-height:130px"
        >

        <div class="actions">
            <button type="button" class="claim">인장 획득</button>
            <button type="button" class="close">닫기</button>
        </div>
        `
    );

    d.querySelector(".claim").onclick = () => {
        if (gameState !== s) return;

        if (!claimStellarSigil(s)) return;

        d.close();
        engine.render();
        checkpoint(engine);

        engine.showMessage(
            "별의 인장을 획득했다. 마침내 세 인장이 모두 모였다.",
            7500
        );
    };

    d.showModal();
}