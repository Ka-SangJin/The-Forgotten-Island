import { gameState } from "../core/state.js";

import {
    phases,
    getPhases,
    installGear,
    canOperate,
    turnPhase,
    resetPhases,
    activateMoonClock,
    claimLunarSigil
} from "../systems/moon-clock.js";

const glyphs = [
    "🌑","🌒","🌓","🌔",
    "🌕","🌖","🌗","🌘"
];

export function collectLunarSigil(engine) {
    if (!claimLunarSigil(gameState)) return;

    engine.render();
    engine.onCheckpoint?.();

    engine.showMessage(
        "달의 인장을 획득했다. 차가운 달빛이 손바닥에 머문다.",
        6500
    );
}

export function openMoonClock(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        s.currentScene !== "moon_clock" ||
        s.flags.moonClockActivated
    ) return;

    if (!s.flags.moonClockGearInstalled) {
        if (!installGear(s)) {
            engine.showMessage(
                "청동 톱니바퀴를 선택하고 시계를 조사하자."
            );
            return;
        }

        engine.render();
        engine.onCheckpoint?.();
    }

    if (s.environment.timeOfDay !== "night") {
        engine.showMessage(
            "톱니바퀴는 설치되었지만 시계가 움직이지 않는다. 달빛이 필요하다."
        );
        return;
    }

    if (!canOperate(s)) return;

    const d = document.createElement("dialog");

    d.id = "moon-clock-dialog";
    d.setAttribute("aria-label","달빛 시계");

    d.innerHTML = `
        <style>
        #moon-clock-dialog::backdrop {
            background:#060d20e8;
            backdrop-filter:blur(5px);
        }

        #moon-clock-dialog {
            box-sizing:border-box;
            width:min(94vw,740px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #c1aa79;
            border-radius:16px;
            color:#e8e9f5;
            background:radial-gradient(
                ellipse at top,#293b63,#0a1021
            );
            text-align:center;
        }

        #moon-clock-dialog img {
            width:100%;
            max-height:25dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #moon-clock-dialog .dials {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:10px;
            margin:18px 0;
        }

        #moon-clock-dialog button {
            font:inherit;
            color:#e8e9f5;
            background:#283651;
            border:1px solid #c1aa79;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #moon-clock-dialog .dial {
            display:grid;
            place-items:center;
            width:clamp(62px,20vw,115px);
            aspect-ratio:1;
            margin:10px auto;
            border:5px double #c1aa79;
            border-radius:50%;
            background:radial-gradient(
                circle,#344b74,#101b32
            );
            box-shadow:0 0 16px #6e9be333;
        }

        #moon-clock-dialog .moon {
            font-size:clamp(30px,8vw,62px);
        }

        #moon-clock-dialog .status {
            min-height:44px;
            color:#b7c9f4;
        }

        #moon-clock-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>달빛 시계</h2>

        <img
            src="./assets/backgrounds/moon-clock/moonlit_clock_detail.webp"
            alt="달의 위상을 기록하는 천문 시계"
        >

        <p>달의 세 가지 모습을 올바른 순서로 맞추자.</p>

        <div class="dials"></div>

        <p class="status" aria-live="polite">
            톱니바퀴가 달빛에 반응하고 있다.
        </p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">시계 작동</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const row = d.querySelector(".dials");
    const status = d.querySelector(".status");
    const units = [];

    function render() {
        const values = getPhases(s);

        units.forEach((unit,i) => {
            unit.querySelector(".moon").textContent =
                glyphs[values[i]];

            unit.querySelector(".reading").textContent =
                phases[values[i]];

            unit.querySelector("button").setAttribute(
                "aria-label",
                `${i+1}번 달: ${phases[values[i]]}`
            );
        });
    }

    for (let i=0;i<3;i++) {
        const unit = document.createElement("div");

        unit.innerHTML = `
            <strong>${i+1}번 달</strong>
            <button type="button" class="dial">
                <span class="moon"></span>
            </button>
            <span class="reading"></span>
        `;

        unit.querySelector("button").onclick = () => {
            if (gameState !== s) return;

            if (turnPhase(s,i)) {
                render();
                engine.onCheckpoint?.();
                status.textContent = "달의 위상이 바뀌었다.";
            }
        };

        units.push(unit);
        row.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetPhases(s)) {
            render();
            engine.onCheckpoint?.();
            status.textContent = "시계를 초기화했다.";
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!activateMoonClock(s)) {
            status.textContent =
                "달의 순서가 올바르지 않다.";
            return;
        }

        d.close();

        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "오래된 시계가 움직이기 시작하고 달의 인장이 나타났다.",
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