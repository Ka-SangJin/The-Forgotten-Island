import {
    gameState
} from "../core/state.js";

import {
    getHint
} from "../systems/hints.js";

export function mountHints(menu, blocked) {
    const btn =
        document.createElement("button");

    btn.type = "button";
    btn.id = "hint-button";
    btn.className = menu.className;
    btn.textContent = "힌트";
    btn.title = "힌트 (K)";

    menu.before(btn);

    const d =
        document.createElement("dialog");

    d.id = "island-hint";

    d.setAttribute(
        "aria-label",
        "탐험 힌트"
    );

    d.innerHTML = `
        <style>
            #island-hint::backdrop {
                background: #04161bd9;
                backdrop-filter: blur(5px);
            }

            #island-hint {
                width: min(90vw, 420px);

                box-sizing: border-box;

                background:
                    radial-gradient(
                        ellipse at top,
                        #244847,
                        #102b30
                    );

                color: #f6dfad;

                border: 1px solid #b99b68;

                border-radius: 12px;

                padding: 28px;

                text-align: center;

                box-shadow:
                    0 24px 90px #0009;
            }

            #island-hint strong {
                font-size: 18px;

                letter-spacing: 2px;
            }

            #island-hint p {
                color: #d6ebe4;

                line-height: 1.9;

                word-break: keep-all;

                margin: 24px 0;

                font-size: 16px;
            }

            #island-hint button {
                min-height: 44px;

                padding: 9px 14px;

                color: inherit;

                border: 1px solid #9d916e;

                background: #1b4246;

                border-radius: 6px;

                cursor: pointer;

                transition: background .2s;
            }

            #island-hint button:hover {
                background: #365e58;
            }
        </style>

        <strong></strong>

        <p aria-live="polite"></p>

        <button type="button">
            닫기
        </button>

        <button type="button">
            다음 힌트
        </button>
    `;

    document.body.append(d);

    const [close, next] =
        d.querySelectorAll("button");

    let steps;
    let index;

    function render() {
        d.querySelector("strong").textContent =
            "탐험 힌트 · " +
            (index + 1) +
            " / 3";

        d.querySelector("p").textContent =
            steps[index];

        next.textContent = [
            "다음 힌트",
            "풀이 방향 보기",
            "처음부터"
        ][index];
    }

    function toggle() {
        if (d.open) {
            d.close();
            return;
        }

        if (blocked()) {
            return;
        }

        steps = getHint(gameState).steps;

        index = 0;

        render();

        d.showModal();
    }

    close.onclick = () => d.close();

    next.onclick = () => {
        index = (index + 1) % 3;

        render();
    };

    btn.onclick = toggle;

    d.onkeydown = event => {
        event.stopPropagation();
    };

    document.addEventListener(
        "keydown",
        event => {
            if (
                event.key.toLowerCase() === "k" &&
                !event.repeat &&
                !event.isComposing &&
                !event.altKey &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.target.closest?.(
                    "input,textarea,[contenteditable]"
                )
            ) {
                toggle();
            }
        },
        true
    );
}
