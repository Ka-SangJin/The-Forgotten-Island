import { gameState } from "../core/state.js";

import {
    targetLevels,
    getControls,
    waterLevels,
    isBalanced,
    canOperate,
    turnControl,
    resetControls,
    openFloodgate
} from "../systems/floodgate.js";

export function openFloodgatePanel(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        !canOperate(s)
    ) return;

    const d = document.createElement("dialog");

    d.id = "floodgate-dialog";
    d.setAttribute("aria-label","수문 조절 장치");

    d.innerHTML = `
        <style>
        #floodgate-dialog::backdrop {
            background:#04131de8;
            backdrop-filter:blur(5px);
        }

        #floodgate-dialog {
            box-sizing:border-box;
            width:min(94vw,720px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #b5a078;
            border-radius:16px;
            color:#e7eee9;
            background:radial-gradient(
                ellipse at top,#294957,#09151d
            );
            text-align:center;
        }

        #floodgate-dialog h2 {
            margin:0 0 12px;
            font-family:serif;
            letter-spacing:2px;
        }

        #floodgate-dialog img {
            width:100%;
            max-height:23dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #floodgate-dialog .channels {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:12px;
            margin:16px 0;
        }

        #floodgate-dialog .tank {
            position:relative;
            height:clamp(80px,18dvh,150px);
            width:clamp(40px,12vw,70px);
            margin:10px auto;
            overflow:hidden;
            border:3px solid #9bafb0;
            border-radius:8px;
            background:#08141b;
        }

        #floodgate-dialog .water {
            position:absolute;
            bottom:0;
            left:0;
            width:100%;
            height:0;
            background:linear-gradient(
                #72d8e7,#226f9c
            );
            transition:height .45s ease;
            box-shadow:0 -3px 12px #9cecff;
        }

        #floodgate-dialog .target {
            position:absolute;
            left:0;
            width:100%;
            border-top:2px dashed #f3d89a;
            z-index:2;
        }

        #floodgate-dialog .tank.balanced {
            border-color:#a9dfaa;
            box-shadow:0 0 12px #8fca8d55;
        }

        #floodgate-dialog button {
            font:inherit;
            color:#f3e7cd;
            background:#263f49;
            border:1px solid #b5a078;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #floodgate-dialog .dial {
            display:grid;
            place-items:center;
            width:clamp(56px,17vw,100px);
            aspect-ratio:1;
            margin:8px auto;
            border:5px double #b5a078;
            border-radius:50%;
            background:radial-gradient(
                circle,#516365,#172a33
            );
        }

        #floodgate-dialog .pointer {
            font-size:clamp(26px,7vw,44px);
            transition:transform .25s ease;
        }

        #floodgate-dialog .status {
            min-height:42px;
            color:#c0e5e9;
        }

        #floodgate-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>잊혀진 수문</h2>

        <img
            src="./assets/backgrounds/floodgate/floodgate_control_detail.webp"
            alt="수문 수위 조절 장치"
        >

        <p>세 수로의 수위를 기록에 맞게 조절하자.</p>

        <div class="channels"></div>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">수문 개방</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const row = d.querySelector(".channels");
    const status = d.querySelector(".status");
    const units = [];
    const names = ["왼쪽","가운데","오른쪽"];

    function render() {
        const values = getControls(s);
        const levels = waterLevels(values);

        units.forEach((unit,i) => {
            unit.querySelector(".water").style.height =
                `${levels[i]*25}%`;

            unit.querySelector(".target").style.bottom =
                `${targetLevels[i]*25}%`;

            unit.querySelector(".tank").classList.toggle(
                "balanced",
                levels[i] === targetLevels[i]
            );

            unit.querySelector(".level").textContent =
                `수위 ${levels[i]} / 목표 ${targetLevels[i]}`;

            unit.querySelector(".value").textContent =
                `조절기 ${values[i]}`;

            unit.querySelector(".pointer").style.transform =
                `rotate(${values[i]*72}deg)`;

            unit.querySelector("button").setAttribute(
                "aria-label",
                `${names[i]} 조절기 ${values[i]}`
            );
        });

        status.textContent = isBalanced(values)
            ? "세 수로가 균형을 이루었다."
            : "수위가 서로 연결되어 움직인다.";
    }

    for (let i=0;i<3;i++) {
        const unit = document.createElement("div");

        unit.innerHTML = `
            <strong>${names[i]} 수로</strong>

            <div class="tank">
                <div class="water"></div>
                <div class="target"></div>
            </div>

            <div class="level"></div>

            <button type="button" class="dial">
                <span class="pointer">↑</span>
            </button>

            <span class="value"></span>
        `;

        unit.querySelector("button").onclick = () => {
            if (gameState !== s) return;

            if (turnControl(s,i)) {
                render();
                engine.onCheckpoint?.();
            }
        };

        units.push(unit);
        row.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetControls(s)) {
            render();
            engine.onCheckpoint?.();
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!openFloodgate(s)) {
            status.textContent =
                "수압이 불균형하다. 수위를 다시 조절하자.";
            return;
        }

        d.close();

        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "거대한 청동 수문이 천천히 올라가고 오래된 수로에 물이 흐르기 시작한다.",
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