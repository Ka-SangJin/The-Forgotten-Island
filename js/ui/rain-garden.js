import { gameState } from "../core/state.js";

import {
    directions,
    getGates,
    getPorts,
    traceFlow,
    canOperate,
    turnGate,
    resetGates,
    restoreRainGarden
} from "../systems/rain-garden.js";

export function openRainGarden(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        !canOperate(s)
    ) return;

    const d = document.createElement("dialog");

    d.id = "rain-garden-dialog";
    d.setAttribute("aria-label","빗물 연결 장치");

    d.innerHTML = `
        <style>
        #rain-garden-dialog::backdrop {
            background:#031b19e8;
            backdrop-filter:blur(5px);
        }

        #rain-garden-dialog {
            box-sizing:border-box;
            width:min(94vw,740px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #a9b6a1;
            border-radius:16px;
            color:#e5f0e9;
            background:radial-gradient(
                ellipse at top,#35544c,#091c19
            );
            text-align:center;
        }

        #rain-garden-dialog img {
            width:100%;
            max-height:23dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #rain-garden-dialog .channels {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:10px;
            margin:18px 0;
        }

        #rain-garden-dialog button {
            font:inherit;
            color:#e5f0e9;
            background:#29453e;
            border:1px solid #a9b6a1;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #rain-garden-dialog .gate {
            display:block;
            width:100%;
            max-width:130px;
            margin:8px auto;
            padding:5px;
        }

        #rain-garden-dialog svg {
            display:block;
            width:100%;
        }

        #rain-garden-dialog .pipe {
            fill:none;
            stroke:#647b79;
            stroke-width:18;
            stroke-linecap:round;
            stroke-linejoin:round;
        }

        #rain-garden-dialog .pipe.wet {
            stroke:#70d9f0;
            filter:drop-shadow(0 0 5px #6bc7e9);
        }

        #rain-garden-dialog .status {
            min-height:44px;
            color:#aee6d9;
        }

        #rain-garden-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>비의 정원</h2>

        <img
            src="./assets/backgrounds/rain-garden/rain_garden_water_detail.webp"
            alt="오래된 빗물 수로"
        >

        <p>세 수로를 회전시켜 빗물의 흐름을 이어 주자.</p>

        <div class="channels"></div>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">물길 복원</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const row = d.querySelector(".channels");
    const status = d.querySelector(".status");
    const units = [];

    const points = [
        [50,5],
        [95,50],
        [50,95],
        [5,50]
    ];

    function render() {
        const values = getGates(s);
        const flow = traceFlow(values);

        units.forEach((unit,i) => {
            const ports = getPorts(i,values[i]);

            const a = points[ports[0]];
            const b = points[ports[1]];

            const path = unit.querySelector(".pipe");

            path.setAttribute(
                "d",
                `M${a[0]} ${a[1]} L50 50 L${b[0]} ${b[1]}`
            );

            path.classList.toggle(
                "wet",
                i < flow.reached
            );

            unit.querySelector(".reading").textContent =
                ports.map(p => directions[p]).join(" - ");

            unit.querySelector("button").setAttribute(
                "aria-label",
                `${i+1}번 수로 회전`
            );
        });

        status.textContent = flow.connected
            ? "빗물이 모든 수로를 통과한다."
            : `${flow.reached}/3개 수로가 연결되었다.`;
    }

    for (let i=0;i<3;i++) {
        const unit = document.createElement("div");

        unit.innerHTML = `
            <strong>${i+1}번 수로</strong>

            <button type="button" class="gate">
                <svg viewBox="0 0 100 100">
                    <rect
                        x="2" y="2"
                        width="96" height="96"
                        rx="12"
                        fill="#102b2b"
                        stroke="#a9b6a1"
                    />
                    <path class="pipe"/>
                    <circle
                        cx="50" cy="50" r="8"
                        fill="#c2c5a2"
                    />
                </svg>
            </button>

            <span class="reading"></span>
        `;

        unit.querySelector("button").onclick = () => {
            if (gameState !== s) return;

            if (turnGate(s,i)) {
                render();
                engine.onCheckpoint?.();
            }
        };

        units.push(unit);
        row.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetGates(s)) {
            render();
            engine.onCheckpoint?.();
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!restoreRainGarden(s)) {
            status.textContent =
                "빗물이 마지막 정원까지 도달하지 못했다.";
            return;
        }

        d.close();

        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "오래된 물길이 이어지고 빗물이 정원 전체로 퍼져 나간다.",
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