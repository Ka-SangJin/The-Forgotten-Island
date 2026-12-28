import { gameState } from "../core/state.js";

import {
    symbols,
    getSeals,
    installSeed,
    canOperate,
    turnSeal,
    resetSeals,
    openTree
} from "../systems/ancient-tree.js";

const glyphs = ["●","♧","❧","✿"];

export function openAncientTree(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        s.currentScene !== "ancient_tree" ||
        s.flags.ancientTreeOpened
    ) return;

    if (!s.flags.ancientTreeSeedInstalled) {
        if (!installSeed(s)) {
            engine.showMessage(
                "황금 씨앗을 선택하고 봉인 장치를 조사하자."
            );
            return;
        }

        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "황금 씨앗이 작은 빛을 내며 장치에 자리 잡았다."
        );
    }

    if (!canOperate(s)) return;

    const d = document.createElement("dialog");

    d.id = "ancient-tree-dialog";
    d.setAttribute("aria-label","생명의 봉인");

    d.innerHTML = `
        <style>
        #ancient-tree-dialog::backdrop {
            background:#06130de8;
            backdrop-filter:blur(5px);
        }

        #ancient-tree-dialog {
            box-sizing:border-box;
            width:min(94vw,680px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #b4a477;
            border-radius:16px;
            background:radial-gradient(
                ellipse at top,#344b30,#0c1a12
            );
            color:#f1e7cc;
            text-align:center;
        }

        #ancient-tree-dialog img {
            width:100%;
            max-height:25dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #ancient-tree-dialog .seals {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:8px;
            margin:18px 0;
        }

        #ancient-tree-dialog button {
            font:inherit;
            color:#f1e7cc;
            background:#263d29;
            border:1px solid #b4a477;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #ancient-tree-dialog .seal {
            display:grid;
            place-items:center;
            margin:10px auto;
            width:clamp(64px,20vw,110px);
            aspect-ratio:1;
            border:5px double #b4a477;
            border-radius:50%;
            background:radial-gradient(
                circle,#49613c,#14241a
            );
            box-shadow:inset 0 0 20px #0009;
        }

        #ancient-tree-dialog .glyph {
            font-size:clamp(28px,7vw,50px);
            color:#c9ed9a;
            text-shadow:0 0 12px #a9d875;
        }

        #ancient-tree-dialog .status {
            min-height:44px;
            color:#d4e9b8;
        }

        #ancient-tree-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>생명의 봉인</h2>

        <img
            src="./assets/backgrounds/ancient-tree/ancient_tree_seal_detail.webp"
            alt="세 개의 생명 봉인 장치"
        >

        <p>씨앗에서 시작되는 생명의 순서를 완성하자.</p>

        <div class="seals"></div>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">봉인 해제</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const row = d.querySelector(".seals");
    const status = d.querySelector(".status");
    const units = [];

    function render() {
        const values = getSeals(s);

        units.forEach((unit,i) => {
            unit.querySelector(".glyph").textContent =
                glyphs[values[i]];

            unit.querySelector(".reading").textContent =
                symbols[values[i]];

            unit.querySelector("button").setAttribute(
                "aria-label",
                `${i+1}번 봉인: ${symbols[values[i]]}`
            );
        });
    }

    for (let i=0;i<3;i++) {
        const unit = document.createElement("div");

        unit.innerHTML = `
            <span>${i+1}번 봉인</span>
            <button type="button" class="seal">
                <span class="glyph"></span>
            </button>
            <span class="reading"></span>
        `;

        unit.querySelector("button").onclick = () => {
            if (gameState !== s) return;

            if (turnSeal(s,i)) {
                render();
                engine.onCheckpoint?.();

                status.textContent =
                    "석조 장치의 문양이 바뀌었다.";
            }
        };

        units.push(unit);
        row.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetSeals(s)) {
            render();
            engine.onCheckpoint?.();
            status.textContent = "봉인을 초기화했다.";
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!openTree(s)) {
            status.textContent =
                "생명의 흐름이 아직 이어지지 않는다.";
            return;
        }

        d.close();

        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "세 석판에서 빛이 피어나고 나무의 오래된 문이 열렸다.",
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