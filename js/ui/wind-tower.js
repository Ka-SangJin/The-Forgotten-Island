import { gameState } from "../core/state.js";

import {
    directions,
    getDirections,
    turnDirection,
    resetDirections,
    ringBells,
    canOperate
} from "../systems/wind-tower.js";

const arrows = ["↑", "→", "↓", "←"];

export function openWindTower(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]") ||
        !canOperate(s)
    ) return;

    const d = document.createElement("dialog");

    d.id = "wind-tower-dialog";
    d.setAttribute("aria-label", "바람의 탑 장치");

    d.innerHTML = `
        <style>
        #wind-tower-dialog::backdrop {
            background:#040b13e8;
            backdrop-filter:blur(5px);
        }

        #wind-tower-dialog {
            box-sizing:border-box;
            width:min(94vw,720px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #b8a479;
            border-radius:16px;
            color:#eee6d4;
            background:radial-gradient(
                ellipse at top,#344d50,#10191e
            );
            text-align:center;
        }

        #wind-tower-dialog img {
            width:100%;
            max-height:25dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #wind-tower-dialog .controls {
            display:grid;
            grid-template-columns:repeat(4,minmax(0,1fr));
            gap:8px;
            margin:18px 0;
        }

        #wind-tower-dialog button {
            font:inherit;
            color:#f3e7c9;
            background:#253b40;
            border:1px solid #b8a479;
            border-radius:8px;
            padding:10px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #wind-tower-dialog button:disabled {
            opacity:.5;
            cursor:default;
        }

        #wind-tower-dialog .dial {
            display:grid;
            place-items:center;
            margin:10px auto;
            width:clamp(48px,17vw,100px);
            aspect-ratio:1;
            border:4px double #b8a479;
            border-radius:50%;
            background:radial-gradient(
                circle,#52716d,#172c32
            );
        }

        #wind-tower-dialog .arrow {
            font-size:clamp(24px,6vw,46px);
        }

        #wind-tower-dialog .bell {
            font-size:26px;
            color:#a89770;
        }

        #wind-tower-dialog .bell.ringing {
            color:#ffe2a0;
            text-shadow:0 0 18px #ffd27c;
            animation:wind-bell .45s ease-in-out infinite;
        }

        @keyframes wind-bell {
            0%,100% { transform:rotate(-12deg); }
            50% { transform:rotate(12deg); }
        }

        #wind-tower-dialog .status {
            min-height:44px;
            color:#c4e5df;
        }

        #wind-tower-dialog .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }
        </style>

        <h2>바람의 탑</h2>

        <img
            src="./assets/backgrounds/wind-tower/wind_tower_mechanism_detail.webp"
            alt="풍향 조절 장치"
        >

        <p>네 개의 종에 바람이 흐르는 방향을 설정하자.</p>

        <div class="controls"></div>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="ring">종 울리기</button>
            <button type="button" class="close">닫기</button>
        </div>
    `;

    const controls = d.querySelector(".controls");
    const status = d.querySelector(".status");
    const units = [];

    let playing = false;
    let timer = null;
    let audio = null;

    function render() {
        const values = getDirections(s);

        units.forEach((unit, i) => {
            unit.querySelector(".arrow").textContent =
                arrows[values[i]];

            unit.querySelector(".reading").textContent =
                directions[values[i]];

            unit.querySelector("button").setAttribute(
                "aria-label",
                `${i + 1}번 풍향: ${directions[values[i]]}`
            );
        });
    }

    function playTone(index) {
        if (!audio || audio.state !== "running") return;

        try {
            const now = audio.currentTime;
            const frequencies = [261.63, 329.63, 392, 523.25];

            const oscillator = audio.createOscillator();
            const gain = audio.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = frequencies[index];

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(
                0.12, now + 0.03
            );
            gain.gain.exponentialRampToValueAtTime(
                0.0001, now + 0.65
            );

            oscillator.connect(gain);
            gain.connect(audio.destination);

            oscillator.start(now);
            oscillator.stop(now + 0.7);
        } catch {
            // Audio is optional.
        }
    }

    for (let i = 0; i < 4; i++) {
        const unit = document.createElement("div");

        unit.innerHTML = `
            <div class="bell">♧</div>
            <span>${i + 1}번 종</span>
            <button type="button" class="dial">
                <span class="arrow"></span>
            </button>
            <span class="reading"></span>
        `;

        unit.querySelector("button").onclick = () => {
            if (playing || gameState !== s) return;

            if (turnDirection(s, i)) {
                render();
                engine.onCheckpoint?.();

                status.textContent =
                    "바람이 흐르는 방향을 변경했다.";
            }
        };

        units.push(unit);
        controls.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (playing || gameState !== s) return;

        if (resetDirections(s)) {
            render();
            engine.onCheckpoint?.();
            status.textContent = "풍향을 초기화했다.";
        }
    };

    d.querySelector(".ring").onclick = () => {
        if (playing || gameState !== s) return;

        const result = ringBells(s);

        if (!result.success) {
            status.textContent =
                "바람의 흐름이 이어지지 않는다. 기록을 다시 살펴보자.";
            return;
        }

        playing = true;

        engine.onCheckpoint?.();

        try {
            const AudioClass =
                window.AudioContext || window.webkitAudioContext;

            if (AudioClass) {
                audio = new AudioClass();
                audio.resume().catch(() => {});
            }
        } catch {
            audio = null;
        }

        d.querySelectorAll("button").forEach(
            button => button.disabled = true
        );

        let index = 0;

        function nextBell() {
            if (!d.open || gameState !== s) {
                if (d.open) d.close();
                return;
            }

            units.forEach(unit =>
                unit.querySelector(".bell")
                    .classList.remove("ringing")
            );

            if (index >= result.sequence.length) {
                d.close();

                engine.render();
                engine.onCheckpoint?.();

                engine.showMessage(
                    "네 종의 소리가 이어지자 오래된 보관함이 열렸다.",
                    7500
                );

                return;
            }

            const bell = result.sequence[index];

            units[bell].querySelector(".bell")
                .classList.add("ringing");

            status.textContent =
                `${bell + 1}번 종이 울린다...`;

            playTone(bell);

            index++;
            timer = setTimeout(nextBell, 650);
        }

        nextBell();
    };

    d.querySelector(".close").onclick = () => {
        if (!playing) d.close();
    };

    d.addEventListener("cancel", e => {
        if (playing) e.preventDefault();
    });

    d.addEventListener("keydown", e => {
        e.stopPropagation();

        if (e.key === "Escape") {
            e.preventDefault();

            if (!playing) d.close();
        }
    });

    d.addEventListener("close", () => {
        if (timer !== null) clearTimeout(timer);

        if (audio) {
            audio.close().catch(() => {});
        }

        d.remove();
    }, { once:true });

    document.body.appendChild(d);

    render();
    d.showModal();
}