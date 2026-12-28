import { gameState } from "../core/state.js";

import {
    getValves,
    waterLevels,
    turnValve,
    resetValves,
    bloomGreenhouse,
    canOperate
} from "../systems/greenhouse.js";

export function openGreenhouse(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        !canOperate(s)
    ) {
        return;
    }

    const d = document.createElement("dialog");

    d.id = "greenhouse-dialog";
    d.setAttribute("aria-label", "온실 급수 장치");

    d.innerHTML = `
        <style>
        #greenhouse-dialog::backdrop {
            background: #06100ee8;
            backdrop-filter: blur(6px);
        }

        #greenhouse-dialog {
            box-sizing: border-box;
            width: min(94vw, 660px);
            max-height: 94dvh;
            overflow: auto;
            padding: 20px;
            border: 1px solid #a89160;
            border-radius: 16px;
            color: #eadfc0;
            background: radial-gradient(
                ellipse at top,
                #29463b,
                #0c1b17 85%
            );
            text-align: center;
            box-shadow: 0 20px 90px #000a;
        }

        #greenhouse-dialog h2 {
            font-family: serif;
            letter-spacing: 3px;
            margin: 0 0 14px;
        }

        #greenhouse-dialog .device-art {
            width: 100%;
            max-height: 25dvh;
            object-fit: contain;
            border-radius: 8px;
            border: 1px solid #8c8054;
        }

        #greenhouse-dialog p {
            font-size: 14px;
            line-height: 1.7;
        }

        #greenhouse-dialog .valves {
            display: grid;
            grid-template-columns: repeat(3,minmax(0,1fr));
            gap: 8px;
            margin: 18px 0;
        }

        #greenhouse-dialog .valve-unit {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 9px;
        }

        #greenhouse-dialog button {
            font: inherit;
            color: #f1e1b7;
            background: #213b31;
            border: 1px solid #aa925b;
            border-radius: 8px;
            padding: 11px 16px;
            cursor: pointer;
            touch-action: manipulation;
        }

        #greenhouse-dialog button:focus-visible {
            outline: 2px solid #c5f7da;
            outline-offset: 3px;
        }

        #greenhouse-dialog .valve {
            position: relative;
            width: clamp(60px,20vw,105px);
            aspect-ratio: 1;
            padding: 0;
            border: 4px double #bca168;
            border-radius: 50%;
            background: radial-gradient(
                circle,
                #54442c 10%,
                #b69857 13%,
                #55472e 28%,
                #8b764a 30%,
                #3e4738 65%,
                #af9259 68%,
                #27372e 78%
            );
            box-shadow: inset 0 0 15px #000b;
        }

        #greenhouse-dialog .pointer {
            position: absolute;
            inset: 0;
            color: #ffe8a6;
            font-size: 22px;
            transition: transform .25s ease;
            pointer-events: none;
        }

        #greenhouse-dialog .tube {
            position: relative;
            width: 34px;
            height: 78px;
            border: 2px solid #9cb8a6;
            border-radius: 8px;
            background: #061d20;
            overflow: hidden;
        }

        #greenhouse-dialog .water {
            position: absolute;
            bottom: 0;
            width: 100%;
            background: linear-gradient(
                #a7ebdf,
                #328e94
            );
            transition: height .3s ease;
        }

        #greenhouse-dialog .tick {
            position: absolute;
            left: 0;
            width: 100%;
            border-top: 1px solid #ffffff55;
            pointer-events: none;
        }

        #greenhouse-dialog .status {
            min-height: 26px;
            color: #b4e7ca;
            margin: 12px 0;
        }

        #greenhouse-dialog .actions {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 8px;
        }

        @media(prefers-reduced-motion:reduce) {
            #greenhouse-dialog .water,
            #greenhouse-dialog .pointer {
                transition: none;
            }
        }
        </style>

        <h2>온실 급수 장치</h2>

        <img
            class="device-art"
            src="./assets/backgrounds/greenhouse/greenhouse_irrigation_detail.webp"
            alt="오래된 황동 급수 밸브"
        >

        <p>
            밸브를 돌려 세 물길의 수위를 조절하자.<br>
            연결된 물길은 함께 영향을 받는다.
        </p>

        <div class="valves"></div>

        <div class="status" aria-live="polite">
            급수 장치가 멈춰 있다.
        </div>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">급수 시작</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const row = d.querySelector(".valves");
    const status = d.querySelector(".status");

    const names = ["왼쪽", "가운데", "오른쪽"];
    const units = [];

    let solved = false;

    function render() {
        const valves = getValves(s);
        const levels = waterLevels(valves);

        units.forEach((unit, i) => {
            unit.querySelector(".pointer").style.transform =
                "rotate(" + valves[i] * 90 + "deg)";

            unit.querySelector(".water").style.height =
                levels[i] / 3 * 100 + "%";

            unit.querySelector(".reading").textContent =
                "수위 " + levels[i] + " / 3";

            unit.querySelector(".setting").textContent =
                "밸브 " + valves[i];

            unit.querySelector("button").setAttribute(
                "aria-label",
                names[i] + " 밸브, 현재 " + valves[i]
            );
        });
    }

    for (let i = 0; i < 3; i++) {
        const unit = document.createElement("div");

        unit.className = "valve-unit";

        unit.innerHTML =
            "<span>" + names[i] + "</span>" +
            '<button type="button" class="valve">' +
            '<span class="pointer">▲</span></button>' +
            '<span class="setting"></span>' +
            '<div class="tube">' +
            '<div class="water"></div>' +
            '<div class="tick" style="bottom:33.33%"></div>' +
            '<div class="tick" style="bottom:66.66%"></div>' +
            '</div><span class="reading"></span>';

        unit.querySelector("button").onclick = () => {
            if (solved || gameState !== s) return;

            if (turnValve(s, i)) {
                render();
                engine.onCheckpoint?.();

                status.textContent =
                    "연결된 물길의 수위가 변했다.";
            }
        };

        units.push(unit);
        row.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (solved || gameState !== s) return;

        if (resetValves(s)) {
            render();
            engine.onCheckpoint?.();

            status.textContent =
                "모든 밸브를 초기화했다.";
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (solved || gameState !== s) return;

        if (!bloomGreenhouse(s)) {
            status.textContent =
                "물의 균형이 맞지 않는다. 정원사의 기록을 확인하자.";

            return;
        }

        solved = true;

        d.querySelectorAll("button").forEach(b => {
            b.disabled = true;
        });

        status.textContent =
            "물이 흐르기 시작한다. 작은 꽃봉오리가 열린다.";

        engine.render();

        setTimeout(() => {
            if (d.open) d.close();

            if (
                gameState === s &&
                s.currentScene === "greenhouse_interior" &&
                !document.getElementById("game-screen").hidden
            ) {
                engine.showMessage(
                    "황금빛 꽃이 피어났다. 꽃 가운데에 작은 씨앗이 보인다.",
                    7500
                );
            }
        }, 1300);
    };

    d.querySelector(".close").onclick = () => d.close();

    d.addEventListener("keydown", e => {
        e.stopPropagation();

        if (e.key === "Escape") {
            e.preventDefault();
            d.close();
        }
    });

    d.addEventListener("close", () => {
        d.remove();
    }, { once: true });

    document.body.appendChild(d);

    render();

    d.showModal();
}