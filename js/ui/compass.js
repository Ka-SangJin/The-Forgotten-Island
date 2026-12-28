import {
    gameState
} from "../core/state.js";

import {
    clues
} from "../data/clues.js";

import {
    solveCompass
} from "../systems/compass.js";

export function openCompass(engine) {
    const s = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ) {
        return;
    }

    if (s.flags.compassSolved) {
        return engine.showMessage(
            "바늘은 멈췄지만, 유리 아래 별빛은 여전히 흔들린다."
        );
    }

    if (!s.discoveredClues.includes("boat_log")) {
        return engine.showMessage(
            "두 바늘에 ‘뱃머리’와 ‘등대’라고 적혀 있다. 왼쪽 일지를 읽어 보자."
        );
    }

    const d = document.createElement("dialog");

    d.id = "boat-dial";

    d.setAttribute(
        "aria-label",
        "항해 나침반"
    );

    d.innerHTML = `
        <style>
            #boat-dial::backdrop {
                background: #04161bdd;
                backdrop-filter: blur(5px);
            }

            #boat-dial {
                width: min(94vw, 420px);

                box-sizing: border-box;

                max-height: 90dvh;

                overflow: auto;

                background:
                    radial-gradient(
                        ellipse at top,
                        #274d4b,
                        #102c32
                    );

                color: #f4dfac;

                border: 1px solid #c5a46c;

                border-radius: 14px;

                text-align: center;

                padding: 22px;
            }

            #boat-dial strong {
                font-size: 21px;
                letter-spacing: 3px;
            }

            #boat-dial p {
                white-space: pre-line;

                font-size: 14px;

                line-height: 1.6;

                word-break: keep-all;

                color: #c7e3d9;
            }

            #boat-dial svg {
                width: min(100%, 230px);

                display: block;

                margin: 12px auto;
            }

            #boat-dial button {
                min-height: 44px;

                min-width: 44px;

                margin: 3px;

                cursor: pointer;

                background: #21464a;

                color: inherit;

                border: 1px solid #a48b5e;

                border-radius: 6px;

                padding: 8px 14px;

                font-size: 16px;
            }

            #boat-dial button:hover {
                background: #3b6560;
            }

            #boat-dial output {
                display: inline-block;

                width: 42%;
            }

            #boat-dial small {
                display: block;

                min-height: 24px;

                margin: 8px 0;

                color: #f4dfac;
            }
        </style>

        <strong>항해 나침반</strong>

        <p></p>

        <svg
            viewBox="-115 -115 230 230"
            aria-hidden="true">

            <circle
                r="108"
                fill="#071d27"
                stroke="#cdaa67"
                stroke-width="3"/>

            <circle
                r="76"
                fill="none"
                stroke="#547772"/>

            <circle
                r="81"
                fill="none"
                stroke="#a58c5f"
                stroke-width="4"
                stroke-dasharray="2 4.36"/>

            <g
                fill="#ead7ad"
                text-anchor="middle"
                dominant-baseline="central"
                font-size="13">
            </g>

            <path
                fill="#ffca65"
                d="M0 -74L9 8L0 0L-9 8Z"/>

            <path
                fill="#75e4db"
                d="M0 -56L6 5L0 0L-6 5Z"/>

            <circle
                r="6"
                fill="#fbf2d1"/>
        </svg>

        <div></div>

        <small aria-live="polite"></small>

        <button type="button">닫기</button>

        <button type="button">방향 확인</button>
    `;

    d.querySelector("p").textContent =
        clues.boat_log.content;

    const dirs = [
        "북",
        "북동",
        "동",
        "남동",
        "남",
        "남서",
        "서",
        "북서"
    ];

    const pos = [0, 2];

    d.querySelector("g").innerHTML =
        dirs.map((name, i) => {
            const angle = i * Math.PI / 4;

            return (
                '<text x="' +
                92 * Math.sin(angle) +
                '" y="' +
                (-92 * Math.cos(angle)) +
                '">' +
                name +
                '</text>'
            );
        }).join("");

    const [close, check] =
        d.querySelectorAll("button");

    const msg = d.querySelector("small");

    close.onclick = () => d.close();

    ["뱃머리", "등대"].forEach((label, i) => {
        const row =
            document.createElement("div");

        row.innerHTML =
            '<button type="button">↶</button>' +
            '<output></output>' +
            '<button type="button">↷</button>';

        d.querySelector("div").append(row);

        function draw() {
            d.querySelectorAll("path")[i]
                .setAttribute(
                    "transform",

                    "rotate(" +
                    pos[i] * 45 +
                    ")"
                );

            const output =
                row.querySelector("output");

            output.style.color = i
                ? "#75e4db"
                : "#ffca65";

            output.textContent =
                label +
                " · " +
                dirs[pos[i]];
        }

        row.querySelectorAll("button")
            .forEach((button, j) => {
                button.setAttribute(
                    "aria-label",

                    label +
                    (j ? " 오른쪽" : " 왼쪽") +
                    " 45도"
                );

                button.onclick = () => {
                    pos[i] =
                        (pos[i] + (j ? 1 : 7)) % 8;

                    msg.textContent = "";

                    draw();
                };
            });

        draw();
    });

    check.onclick = () => {
        if (!solveCompass(s, ...pos)) {
            msg.textContent =
                "걸쇠가 움직이지 않는다. 한 칸은 45도다.";

            return;
        }

        d.close();

        engine.render();

        engine.showMessage(
            "나침반 밑에서 별자리가 새겨진 황동판을 꺼냈다.",
            6000
        );
    };

    d.onkeydown = event =>
        event.stopPropagation();

    d.onclose = () => d.remove();

    document.body.append(d);

    d.showModal();
}
