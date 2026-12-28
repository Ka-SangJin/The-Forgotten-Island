import {
    gameState
} from "../core/state.js";

import {
    measure,
    solve
} from "../systems/workshop.js";

export function openWorkshop(engine) {
    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ) {
        return;
    }

    const s = gameState;

    if (s.flags.heronAligned) {
        return engine.showMessage(
            "빈 서랍 안에 새겨진 글씨. ‘마지막 배는 너를 기다린다.’"
        );
    }

    if (!s.inventory.includes("brass_heron")) {
        return engine.showMessage(
            "긴 부리 모양의 홈. 옆에는 ‘숲의 물지기에게 맡김’이라 적혀 있다."
        );
    }

    if (s.selectedItem !== "brass_heron") {
        return engine.showMessage(
            "가방에서 황동 왜가리를 선택하고 홈을 다시 누르자."
        );
    }

    const d = document.createElement("dialog");

    d.id = "heron-scale";

    d.setAttribute(
        "aria-label",
        "왜가리의 저울"
    );

    d.innerHTML = `
        <style>
            #heron-scale::backdrop {
                background: #041217da;
                backdrop-filter: blur(5px);
            }

            #heron-scale {
                width: min(92vw, 440px);

                max-height: 88dvh;

                box-sizing: border-box;

                text-align: center;

                background:
                    radial-gradient(
                        ellipse at top,
                        #294b48,
                        #122e30
                    );

                color: #f6e2b4;

                padding: 22px;

                border: 1px solid #b9965b;

                border-radius: 12px;

                word-break: keep-all;

                line-height: 1.6;
            }

            #heron-scale button {
                min-width: 44px;
                min-height: 44px;

                margin: 4px;

                background: #21494a;

                color: inherit;

                border: 1px solid #b9965b;

                border-radius: 6px;

                font: inherit;

                cursor: pointer;
            }

            #heron-scale button:hover {
                background: #3a6860;
            }

            #heron-scale [aria-pressed=true] {
                background: #e8c27d;
                color: #132e32;
            }

            #heron-scale output {
                display: block;

                margin: 16px 0;

                color: #c3e7db;
            }

            #heron-scale .beam {
                height: 5px;

                width: 72%;

                margin: 32px auto 0;

                background: #d8b671;

                transform-origin: center;

                transition: transform .25s;
            }
        </style>

        <h2>왜가리의 저울</h2>

        <p>
            왼쪽 날개의 힘은 13이다.
            <br>
            오른쪽 추 두 개의 위치를 정해 균형을 맞추자.
        </p>

        <div class="beam"></div>

        ▲

        <output aria-live="polite"></output>

        <div class="weights"></div>

        <p>각 추의 힘 = 무게 × 칸 번호</p>

        <button type="button">
            돌아가기
        </button>
    `;

    const pos = [1, 1];

    const close = d.querySelector("button");

    close.onclick = () => d.close();

    function draw() {
        const force = measure(...pos);

        d.querySelector(".beam").style.transform =
            "rotate(" +
            ((force - 13) * 1.7) +
            "deg)";

        d.querySelector("output").textContent =
            "왼쪽 13  ·  오른쪽 " + force;

        d.querySelectorAll(".weights button")
            .forEach((button, i) => {
                button.setAttribute(
                    "aria-pressed",

                    String(
                        pos[Math.floor(i / 4)] ===
                        i % 4 + 1
                    )
                );
            });
    }

    for (let i = 0; i < 2; i++) {
        const row =
            document.createElement("div");

        row.textContent = (i + 2) + "추 ";

        for (let n = 1; n <= 4; n++) {
            const button =
                document.createElement("button");

            button.type = "button";

            button.textContent = n;

            button.setAttribute(
                "aria-label",

                "무게 " +
                (i + 2) +
                " 추 " +
                n +
                "칸"
            );

            button.onclick = () => {
                pos[i] = n;

                draw();

                if (solve(s, ...pos)) {
                    d.close();

                    engine.render();

                    engine.showMessage(
                        "서랍에서 선착장 열쇠를 얻었다. ‘마지막 배는 너를 기다린다.’",
                        7000
                    );
                }
            };

            row.append(button);
        }

        d.querySelector(".weights").append(row);
    }

    d.onkeydown = event =>
        event.stopPropagation();

    d.onclose = () => d.remove();

    document.body.append(d);

    draw();

    d.showModal();
}
