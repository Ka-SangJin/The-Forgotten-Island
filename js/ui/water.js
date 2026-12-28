import {
    gameState
} from "../core/state.js";

import {
    addItem
} from "../systems/inventory.js";

import {
    pour
} from "../systems/water.js";

export function openWater(engine) {
    if (
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ) {
        return;
    }

    if (gameState.flags.waterSolved) {
        engine.showMessage(
            "물이 고요하다. 황동 왜가리가 있던 자리만 비어 있다."
        );

        return;
    }

    const d = document.createElement("dialog");

    d.id = "tfi-water";

    d.setAttribute(
        "aria-label",
        "물지기의 저울"
    );

    d.innerHTML = `
        <style>
            #tfi-water::backdrop {
                background: #031514cf;
                backdrop-filter: blur(5px);
            }

            #tfi-water {
                background:
                    radial-gradient(
                        ellipse at top,
                        #255650,
                        #103337
                    );

                color: #f9dfaa;

                border: 1px solid #bb9761;

                text-align: center;

                width: min(90vw, 410px);

                max-height: 90dvh;

                overflow: auto;

                box-sizing: border-box;

                border-radius: 12px;

                padding: 24px;
            }

            #tfi-water h3 {
                font-size: 22px;
                letter-spacing: 3px;
            }

            #tfi-water p {
                line-height: 1.65;

                word-break: keep-all;

                color: #d5e9df;
            }

            #tfi-water section {
                display: grid;

                grid-template-columns: 1fr 1fr;

                gap: 7px;
            }

            #tfi-water button {
                background: #183e41;

                color: inherit;

                min-height: 44px;

                border: 1px solid #ab9566;

                border-radius: 6px;

                cursor: pointer;

                transition: background .2s;
            }

            #tfi-water button:hover {
                background: #346158;
            }

            #tfi-water button:disabled {
                opacity: .45;

                cursor: default;
            }

            #tfi-water output {
                display: flex;

                align-items: end;

                justify-content: center;

                gap: 32px;

                margin: 24px 0;
            }

            #tfi-water b {
                width: 90px;

                border: 2px solid #c1ad78;

                border-top: 0;

                border-radius: 0 0 16px 16px;

                display: grid;

                place-items: center;

                color: white;

                text-shadow: 0 1px 4px black;
            }
        </style>

        <h3>물지기의 저울</h3>

        <p>
            큰 통에 정확히 4L를 남기면 봉인이 풀린다.
            <br>
            물은 통이 가득 차거나 빌 때까지 흐른다.
        </p>

        <output aria-live="polite">
            <b></b>
            <b></b>
        </output>

        <section></section>
    `;

    let v = [0, 0];

    const buttons = [
        "큰 통 채우기",
        "작은 통 채우기",
        "큰 통 비우기",
        "작은 통 비우기",
        "큰 통 → 작은 통",
        "작은 통 → 큰 통",
        "초기화",
        "닫기"
    ].map((label, i) => {
        const button =
            document.createElement("button");

        button.type = "button";

        button.textContent = label;

        button.onclick = () => {
            if (i === 7) {
                d.close();
                return;
            }

            v = i === 6
                ? [0, 0]
                : pour(v, i);

            draw();

            if (v[0] === 4) {
                gameState.flags.waterSolved = true;

                if (
                    !gameState.solvedPuzzles.includes(
                        "forest_measure"
                    )
                ) {
                    gameState.solvedPuzzles.push(
                        "forest_measure"
                    );
                }

                addItem("brass_heron");

                d.close();

                engine.render();

                engine.showMessage(
                    "황동 왜가리를 얻었다. 날개 아래에 내 이름이 새겨져 있다.",
                    6500
                );
            }
        };

        d.querySelector("section").append(button);

        return button;
    });

    function draw() {
        d.querySelectorAll("b").forEach(
            (element, i) => {
                const capacity = i ? 3 : 5;

                element.style.height =
                    capacity * 22 + "px";

                element.style.background =
                    "linear-gradient(to top,#319995 " +
                    v[i] / capacity * 100 +
                    "%,#081f29 0)";

                element.textContent =
                    v[i] +
                    " / " +
                    capacity +
                    " L";
            }
        );

        buttons.forEach((button, i) => {
            button.disabled =
                i < 6 &&
                String(pour(v, i)) === String(v);
        });
    }

    d.onclose = () => d.remove();

    d.onkeydown = event =>
        event.stopPropagation();

    document.body.append(d);

    draw();

    d.showModal();
}
