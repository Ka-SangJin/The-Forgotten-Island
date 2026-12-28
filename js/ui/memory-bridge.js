import { gameState } from "../core/state.js";

import {
    symbols,
    getSequence,
    attuneBridge,
    canOperate,
    pressSymbol,
    undoSymbol,
    resetSequence,
    openMemoryBridge,
    claimSolarSigil
} from "../systems/memory-bridge.js";

const glyphs = {
    sun:"☀",
    moon:"☾",
    wave:"≈",
    star:"✦"
};

const names = {
    sun:"태양",
    moon:"달",
    wave:"파도",
    star:"별"
};

export function collectSolarSigil(engine) {
    const s = gameState;

    if (!s.discoveredClues.includes("archive_resident_record")) {
        engine.showMessage(
            "기록 보관소에 남은 주민의 이야기를 먼저 읽어 보자."
        );
        return;
    }

    if (!s.discoveredClues.includes("forgotten_home_diary")) {
        engine.showMessage(
            "집에 남겨진 일기를 먼저 조사해 보자."
        );
        return;
    }

    if (!claimSolarSigil(s)) return;

    engine.render();
    engine.onCheckpoint?.();

    engine.showMessage(
        "태양의 인장을 획득했다. 오랜 세월을 지나온 따뜻한 빛이 느껴진다.",
        6500
    );
}

export function openMemoryBridgePanel(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        s.currentScene !== "memory_bridge" ||
        s.flags.memoryBridgeOpened
    ) return;

    if (!s.flags.memoryBridgeAttuned) {
        if (!attuneBridge(s)) {
            engine.showMessage(
                "달의 인장을 선택하고 봉인을 조사하자."
            );
            return;
        }

        engine.render();
        engine.onCheckpoint?.();
    }

    if (!canOperate(s)) return;

    const d = document.createElement("dialog");

    d.id = "memory-bridge-dialog";
    d.setAttribute("aria-label","기억의 봉인");

    d.innerHTML = `
        <style>
        #memory-bridge-dialog::backdrop {
            background:#06181ee8;
            backdrop-filter:blur(5px);
        }

        #memory-bridge-dialog {
            box-sizing:border-box;
            width:min(94vw,740px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #b3b6a4;
            border-radius:16px;
            color:#e5f1ee;
            background:radial-gradient(
                ellipse at top,#284b54,#091a21
            );
            text-align:center;
        }

        #memory-bridge-dialog img {
            width:100%;
            max-height:25dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #memory-bridge-dialog .sequence,
        #memory-bridge-dialog .symbols {
            display:grid;
            grid-template-columns:repeat(4,minmax(0,1fr));
            gap:8px;
            margin:14px auto;
            max-width:540px;
        }

        #memory-bridge-dialog .slot {
            display:grid;
            place-items:center;
            aspect-ratio:1.4;
            border:1px solid #758e91;
            border-radius:8px;
            background:#10252c;
            font-size:clamp(24px,7vw,42px);
            color:#a9e6ed;
        }

        #memory-bridge-dialog button {
            font:inherit;
            color:#e5f1ee;
            background:#29464d;
            border:1px solid #b3b6a4;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #memory-bridge-dialog button:disabled {
            opacity:.45;
            cursor:default;
        }

        #memory-bridge-dialog .symbol {
            display:grid;
            justify-items:center;
            gap:4px;
            padding:8px 3px;
        }

        #memory-bridge-dialog .glyph {
            font-size:clamp(28px,8vw,48px);
            color:#dfc78d;
        }

        #memory-bridge-dialog .status {
            min-height:42px;
            color:#b1e5eb;
        }

        #memory-bridge-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>기억의 봉인</h2>

        <img
            src="./assets/backgrounds/memory-bridge/memory_bridge_seal_detail.webp"
            alt="네 문양이 새겨진 기억의 봉인"
        >

        <p>달의 인장이 봉인에 반응한다.</p>

        <div class="sequence"></div>
        <div class="symbols"></div>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="undo">되돌리기</button>
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">봉인 해제</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const slots = d.querySelector(".sequence");
    const buttons = d.querySelector(".symbols");
    const status = d.querySelector(".status");

    function render() {
        const values = getSequence(s);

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
            b => b.disabled = values.length >= 4
        );

        d.querySelector(".undo").disabled =
            values.length === 0;

        status.textContent =
            `${values.length}/4개의 문양이 입력되었다.`;
    }

    for (const symbol of symbols) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "symbol";

        button.innerHTML = `
            <span class="glyph">${glyphs[symbol]}</span>
            <span>${names[symbol]}</span>
        `;

        button.onclick = () => {
            if (gameState !== s) return;

            if (pressSymbol(s,symbol)) {
                render();
                engine.onCheckpoint?.();
            }
        };

        buttons.appendChild(button);
    }

    d.querySelector(".undo").onclick = () => {
        if (gameState !== s) return;

        if (undoSymbol(s)) {
            render();
            engine.onCheckpoint?.();
        }
    };

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetSequence(s)) {
            render();
            engine.onCheckpoint?.();
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!openMemoryBridge(s)) {
            status.textContent =
                "문양의 순서가 기억과 일치하지 않는다.";
            return;
        }

        d.close();

        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "문양이 빛나기 시작하고 다리 끝의 봉인이 천천히 열린다.",
            7500
        );
    };

    d.querySelector(".close").onclick = () => d.close();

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

    document.body.appendChild(d);

    render();
    d.showModal();
}