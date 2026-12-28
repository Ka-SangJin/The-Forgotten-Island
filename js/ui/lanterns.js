
import {gameState} from "../core/state.js";

import {
    INITIAL,
    TARGET,
    toggleLight,
    solveLanterns
} from "../systems/lanterns.js";

import {clues} from "../data/clues.js";

export function openLanterns(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ) {
        return;
    }

    if (s.flags.lanternsSolved) {
        return engine.readClue("boat_memory");
    }

    if (!s.inventory.includes("crystal_pearl")) {
        return engine.showMessage(
            "일곱 개의 점 가운데 둥근 홈이 있다. 수정처럼 투명한 물체가 들어갈 것 같다.",
            7000
        );
    }

    if (s.selectedItem!=="crystal_pearl") {
        return engine.showMessage(
            "수정 진주 안의 배들이 뱃머리를 향해 움직인다. 진주를 선택해 보자."
        );
    }

    let mask = INITIAL;
    let moves = 0;

    const d = document.createElement("dialog");

    d.id = "seven-lights";

    d.setAttribute(
        "aria-label",
        "일곱 번째 배의 기억"
    );

    d.innerHTML = `
        <style>
        #seven-lights::backdrop {
            background:#020e18df;
            backdrop-filter:blur(6px);
        }

        #seven-lights {
            width:min(94vw,490px);
            max-height:92dvh;
            box-sizing:border-box;
            overflow:auto;
            padding:24px 16px;
            border:1px solid #9d855c;
            border-radius:18px;
            background:
                radial-gradient(
                    ellipse at top,
                    #234451,
                    #0a1925 75%
                );
            color:#efe4c6;
            text-align:center;
            font-family:serif;
            box-shadow:0 20px 80px #0009;
        }

        #seven-lights h2 {
            margin:0 0 14px;
            font-size:22px;
            letter-spacing:3px;
        }

        #seven-lights p {
            font-size:14px;
            line-height:1.8;
            white-space:pre-line;
        }

        #seven-lights .ring {
            position:relative;
            width:min(68vw,290px);
            aspect-ratio:1;
            margin:22px auto;
            border-radius:50%;
            border:1px solid #a48d5955;
            background:
                radial-gradient(
                    circle,
                    #4c999839,
                    transparent 65%
                );
        }

        #seven-lights .pearl {
            position:absolute;
            width:31%;
            height:31%;
            top:34.5%;
            left:34.5%;
            object-fit:contain;
            pointer-events:none;
            filter:drop-shadow(0 0 14px #78d9ef88);
        }

        #seven-lights button {
            cursor:pointer;
            font:inherit;
            color:#e9d9b5;
            border:1px solid #a58b58;
            background:#122b36;
            border-radius:8px;
            padding:10px 18px;
            touch-action:manipulation;
        }

        #seven-lights .lamp {
            position:absolute;
            transform:translate(-50%,-50%);
            border-radius:50%;
            width:clamp(40px,12vw,53px);
            height:clamp(40px,12vw,53px);
            padding:0;
            font-size:17px;
            transition:
                background .25s,
                box-shadow .25s,
                color .25s;
        }

        #seven-lights .lamp.on {
            background:
                radial-gradient(
                    circle,
                    #fff7bf,
                    #dca542
                );
            color:#432d10;
            box-shadow:
                0 0 12px #ffe19b,
                0 0 28px #ffb84466;
        }

        #seven-lights .actions {
            display:flex;
            justify-content:center;
            flex-wrap:wrap;
            gap:10px;
        }

        #seven-lights .status {
            color:#96d5da;
            min-height:22px;
        }

        #seven-lights .memory {
            line-height:2;
            white-space:pre-line;
            color:#f5eaca;
            padding:14px;
        }
        </style>

        <h2>일곱 개의 등불</h2>

        <p>
            여섯 척은 빛을 따라 떠나고,<br>
            마지막 한 척은 어둠 속에 남으리라.
        </p>

        <div class="ring">
            <img
                class="pearl"
                src="./assets/items/crystal_pearl.webp"
                alt="수정 진주"
            >
        </div>

        <p>
            하나의 등불을 건드리면 양옆도 함께 변한다.<br>
            1번부터 6번까지 밝히고 7번만 꺼 두자.
        </p>

        <p class="status" aria-live="polite"></p>

        <div class="actions">
            <button type="button" class="reset">
                초기화
            </button>

            <button type="button" class="close">
                닫기
            </button>
        </div>
    `;

    const ring = d.querySelector(".ring");
    const status = d.querySelector(".status");

    const lamps = [];

    function render() {
        for (let i=0;i<7;i++) {
            const on = Boolean(mask & (1<<i));

            lamps[i].classList.toggle("on",on);

            lamps[i].setAttribute(
                "aria-pressed",
                String(on)
            );

            lamps[i].setAttribute(
                "aria-label",
                (i+1)+"번 등불 "+(on?"켜짐":"꺼짐")
            );
        }

        status.textContent = "조작 횟수 "+moves;
    }

    function complete() {
        if (!solveLanterns(s,mask)) {
            return;
        }

        engine.render();

        d.querySelector("h2").textContent =
            "일곱 번째 배의 기억";

        for (const el of d.querySelectorAll(
            "p,.ring,.reset"
        )) {
            el.remove();
        }

        const memory = document.createElement("div");

        memory.className = "memory";

        memory.textContent =
            clues.boat_memory.content;

        d.querySelector(".actions").before(memory);

        d.querySelector(".close").textContent =
            "기록에 보관";

        d.querySelector(".close").focus();

        d.scrollTop = 0;
    }

    for (let i=0;i<7;i++) {
        const angle =
            i*2*Math.PI/7-Math.PI/2;

        const b = document.createElement("button");

        b.type = "button";
        b.className = "lamp";
        b.textContent = String(i+1);

        b.style.left =
            (50+40*Math.cos(angle))+"%";

        b.style.top =
            (50+40*Math.sin(angle))+"%";

        b.addEventListener("click",()=>{
            if (s.flags.lanternsSolved) {
                return;
            }

            mask = toggleLight(mask,i);

            moves++;

            render();

            if (mask===TARGET) {
                complete();
            }
        });

        lamps.push(b);
        ring.appendChild(b);
    }

    d.querySelector(".reset").onclick=()=>{
        mask = INITIAL;
        moves = 0;
        render();
    };

    d.querySelector(".close").onclick=()=>{
        d.close();
    };

    d.addEventListener("keydown",e=>{
        e.stopPropagation();

        if (e.key==="Escape") {
            e.preventDefault();
            d.close();
        }
    });

    d.addEventListener("close",()=>{
        d.remove();
    },{once:true});

    document.body.appendChild(d);

    render();

    d.showModal();
}
