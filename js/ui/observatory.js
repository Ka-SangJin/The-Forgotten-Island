import { gameState } from "../core/state.js";

import {
    symbols,
    getRings,
    installDisc,
    turnRing,
    resetRings,
    activateObservatory,
    canOperate
} from "../systems/observatory.js";

const glyphs = ["☀", "☾", "✦", "≈", "♧", "△"];

export function openObservatory(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        s.currentScene !== "valley_observatory" ||
        s.flags.observatoryActivated
    ) return;

    if (!s.flags.observatoryDiscInstalled) {
        if (installDisc(s)) {
            engine.render();
            engine.showMessage(
                "천문 원판이 중앙의 홈에 정확히 들어갔다."
            );
        } else {
            engine.showMessage(
                "천문 원판을 찾아 선택한 뒤 장치를 조사하자."
            );
            return;
        }
    }

    if (!canOperate(s)) {
        engine.showMessage(
            "달빛이 필요하다. 밤이 되면 다시 조사하자."
        );
        return;
    }

    const d = document.createElement("dialog");
    d.id = "observatory-dialog";
    d.setAttribute("aria-label", "천체 관측 장치");

    d.innerHTML = `
        <style>
        #observatory-dialog::backdrop {
            background:#030817e8;
            backdrop-filter:blur(5px);
        }

        #observatory-dialog {
            box-sizing:border-box;
            width:min(94vw,680px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #b7a16c;
            border-radius:16px;
            color:#eee4ce;
            background:radial-gradient(
                ellipse at top,#263750,#080e1b
            );
            text-align:center;
        }

        #observatory-dialog h2 {
            font-family:serif;
            letter-spacing:3px;
            margin:0 0 12px;
        }

        #observatory-dialog img {
            width:100%;
            max-height:25dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #observatory-dialog .rings {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:8px;
            margin:18px 0;
        }

        #observatory-dialog button {
            font:inherit;
            color:#eae4cc;
            background:#24374b;
            border:1px solid #b7a16c;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #observatory-dialog .ring {
            display:grid;
            place-items:center;
            margin:10px auto;
            width:clamp(64px,20vw,110px);
            aspect-ratio:1;
            border:5px double #b7a16c;
            border-radius:50%;
            background:radial-gradient(
                circle,#304b65,#101c30
            );
            box-shadow:inset 0 0 18px #000a;
        }

        #observatory-dialog .glyph {
            font-size:clamp(26px,7vw,48px);
            color:#e0efff;
            text-shadow:0 0 12px #9acfff;
        }

        #observatory-dialog .status {
            min-height:44px;
            color:#b7dfff;
        }

        #observatory-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>천체 관측 장치</h2>

        <img
            src="./assets/backgrounds/valley/valley_observatory_detail.webp"
            alt="세 개의 천체 관측 고리"
        >

        <p>관측자의 기록에 따라 세 고리의 문양을 정렬하자.</p>

        <div class="rings"></div>
        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">장치 작동</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const status = d.querySelector(".status");
    const row = d.querySelector(".rings");
    const names = ["바깥 고리", "중간 고리", "안쪽 고리"];
    const units = [];

    function render() {
        const rings = getRings(s);

        units.forEach((unit, i) => {
            unit.querySelector(".glyph").textContent =
                glyphs[rings[i]];

            unit.querySelector(".reading").textContent =
                symbols[rings[i]];

            unit.querySelector("button").setAttribute(
                "aria-label",
                names[i] + ", " + symbols[rings[i]]
            );
        });
    }

    for (let i = 0; i < 3; i++) {
        const unit = document.createElement("div");

        unit.innerHTML =
            "<span>" + names[i] + "</span>" +
            '<button type="button" class="ring">' +
            '<span class="glyph"></span></button>' +
            '<span class="reading"></span>';

        unit.querySelector("button").onclick = () => {
            if (gameState !== s) return;

            if (turnRing(s, i)) {
                render();
                engine.onCheckpoint?.();
                status.textContent = "고리가 회전했다.";
            }
        };

        units.push(unit);
        row.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetRings(s)) {
            render();
            engine.onCheckpoint?.();
            status.textContent = "고리를 초기화했다.";
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!activateObservatory(s)) {
            status.textContent =
                "별자리의 빛이 이어지지 않는다.";
            return;
        }

        d.close();
        engine.render();

        engine.showMessage(
            "세 고리가 빛나기 시작한다. 멀리서 오래된 종소리가 들려온다.",
            7500
        );
    };

    d.querySelector(".close").onclick = () => d.close();

    d.addEventListener("keydown", e => {
        e.stopPropagation();

        if (e.key === "Escape") {
            e.preventDefault();
            d.close();
        }
    });

    d.addEventListener("close", () => d.remove(), {
        once:true
    });

    document.body.appendChild(d);
    render();
    d.showModal();
}