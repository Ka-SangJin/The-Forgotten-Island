import {
    gameState
} from "../core/state.js";

import {
    rings,
    hits,
    solveStars
} from "../systems/stars.js";

export function openStars(engine) {
    const state = gameState;

    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ) {
        return;
    }

    if (state.flags.starsAligned) {
        return engine.showMessage(
            "전망실 왼쪽 아래에 관측실로 가는 문이 열려 있다."
        );
    }

    if (state.environment.timeOfDay !== "night") {
        return engine.showMessage(
            "렌즈는 작동 중이다. 별빛을 보려면 밤이 필요하다."
        );
    }

    if (!state.inventory.includes("star_plate")) {
        return engine.showMessage(
            "렌즈 앞에 얇은 판을 끼우는 홈이 있다. 가장자리에 숫자 7이 새겨져 있다."
        );
    }

    if (state.selectedItem !== "star_plate") {
        return engine.showMessage(
            "별자리 황동판을 선택한 뒤 장치를 다시 누르자."
        );
    }

    const d = document.createElement("dialog");

    d.id = "tfi-stars";

    d.setAttribute(
        "aria-label",
        "별자리 투영 장치"
    );

    d.innerHTML = `
        <style>
            #tfi-stars::backdrop {
                background: #020b18dc;
                backdrop-filter: blur(6px);
            }

            #tfi-stars {
                background:
                    radial-gradient(
                        #163753,
                        #081727
                    );

                color: #ffe3aa;

                box-sizing: border-box;

                width: min(94vw, 420px);

                max-height: 90dvh;

                overflow: auto;

                text-align: center;

                border: 1px solid #b09461;

                border-radius: 16px;

                padding: 22px;

                box-shadow:
                    0 20px 90px #0009;
            }

            #tfi-stars strong {
                font-size: 21px;

                letter-spacing: 3px;
            }

            #tfi-stars p {
                color: #c1dce8;

                font-size: 14px;

                line-height: 1.7;

                word-break: keep-all;
            }

            #tfi-stars svg {
                display: block;

                width: min(100%, 254px);

                margin: auto;
            }

            #tfi-stars button {
                min-width: 48px;

                min-height: 44px;

                padding: 6px 12px;

                margin: 4px;

                background: #133449;

                color: inherit;

                border: 1px solid #9f895f;

                border-radius: 6px;

                cursor: pointer;

                font-size: 17px;

                transition: background .2s;
            }

            #tfi-stars button:hover {
                background: #28536a;
            }

            #tfi-stars span {
                display: inline-block;

                width: 90px;
            }

            #tfi-stars output {
                display: block;

                margin: 12px;

                color: #9feee1;
            }
        </style>

        <strong>별자리 투영 장치</strong>

        <p>
            두 고리를 돌려 푸른 별을 금빛 원 안에 맞추자.
        </p>

        <svg
            viewBox="-110 -110 220 220"
            aria-hidden="true">
        </svg>

        <output aria-live="polite"></output>

        <div></div>

        <button type="button">
            닫기
        </button>
    `;

    const pos = [0, 0];

    const point = (r, n) =>
        ' cx="' +
        r * Math.sin(n * Math.PI / 4) +
        '" cy="' +
        (-r * Math.cos(n * Math.PI / 4)) +
        '"';

    d.querySelector("button").onclick =
        () => d.close();

    function draw() {
        let art =
            '<circle r="4" fill="#fff4c7"/>';

        rings.forEach((ring, i) => {
            art +=
                '<circle r="' +
                ring.r +
                '" fill="none" stroke="#466177"/>';

            for (const n of ring.targets) {
                art +=
                    '<circle' +
                    point(ring.r, n) +
                    ' r="10" fill="none" stroke="#ffcf72" stroke-width="2"/>';
            }

            for (const n of ring.stars) {
                art +=
                    '<circle' +
                    point(ring.r, n + pos[i]) +
                    ' r="5" fill="#88f8ff"/>';
            }
        });

        d.querySelector("svg").innerHTML = art;

        d.querySelector("output").textContent =
            "정렬된 별  " +
            (
                hits(0, pos[0]) +
                hits(1, pos[1])
            ) +
            " / 7";
    }

    [
        "안쪽 고리",
        "바깥 고리"
    ].forEach((label, i) => {
        const row =
            document.createElement("div");

        row.innerHTML =
            '<button type="button">↶</button>' +
            '<span>' +
            label +
            '</span>' +
            '<button type="button">↷</button>';

        row.querySelectorAll("button")
            .forEach((button, j) => {
                button.setAttribute(
                    "aria-label",

                    label +
                    (
                        j
                            ? " 시계 방향"
                            : " 반시계 방향"
                    )
                );

                button.onclick = () => {
                    pos[i] =
                        (pos[i] + (j ? 1 : 7)) % 8;

                    draw();

                    if (solveStars(state, ...pos)) {
                        d.close();

                        engine.render();

                        engine.showMessage(
                            "별빛이 벽을 가른다. 왼쪽 아래에 관측실 입구가 드러났다.",
                            6500
                        );
                    }
                };
            });

        d.querySelector("div").append(row);
    });

    d.onkeydown = event =>
        event.stopPropagation();

    d.onclose = () => d.remove();

    document.body.append(d);

    draw();

    d.showModal();
}
