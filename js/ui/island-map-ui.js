import {
    renderDetailedMap
} from "./detailed-map.js";

import {
    gameState
} from "../core/state.js";

import {
    buildMap
} from "../systems/island-map.js";

export function mountIslandMap(menu, blocked) {
    const btn = document.createElement("button");

    btn.type = "button";
    btn.id = "map-button";
    btn.textContent = "지도";
    btn.title = "섬 지도 (M)";
    btn.className = menu.className;

    menu.before(btn);

    const d = document.createElement("dialog");

    d.id = "island-map";

    d.setAttribute("aria-label", "섬 지도");

    d.innerHTML = `
        <style>
            #island-map::backdrop {
                background: #021216cc;
                backdrop-filter: blur(5px);
            }

            #island-map {
                width: min(92vw, 640px);
                max-height: 88dvh;

                box-sizing: border-box;

                padding: 20px;

                background: #102b30;
                color: #f6e5bf;

                border: 1px solid #c1ae7c;
                border-radius: 12px;

                overflow: auto;

                font: 16px Georgia, serif;

                box-shadow:
                    0 24px 90px #0009;
            }

            #island-map .bar {
                display: flex;

                align-items: center;

                justify-content: space-between;
            }

            #island-map .bar strong {
                font-size: 21px;

                letter-spacing: 3px;
            }

            #island-map .bar span {
                color: #b6d7cb;

                font-size: 14px;
            }

            #island-map button {
                font: inherit;

                cursor: pointer;

                color: inherit;

                background: #133238;

                border: 1px solid #b49e72;

                padding: 8px;

                border-radius: 6px;

                min-height: 40px;

                transition:
                    background .2s,
                    box-shadow .2s;
            }

            #island-map button:hover {
                background: #285650;
            }

            #island-map .sea {
                position: relative;

                margin: 16px 0;

                background:
                    radial-gradient(
                        ellipse at center,
                        #28636a,
                        #10343e
                    );

                aspect-ratio: 1.55;

                min-height: 290px;

                overflow: hidden;

                border-radius: 6px;

                border: 1px solid #527876;
            }

            #island-map svg {
                position: absolute;

                inset: 0;

                width: 100%;
                height: 100%;
            }

            #island-map .pin {
                position: absolute;

                transform: translate(-50%, -50%);

                min-width: 42px;

                padding: 6px;

                font-size: 13px;

                white-space: nowrap;

                box-shadow: 0 3px 8px #0006;
            }

            #island-map .pin:disabled {
                opacity: .65;

                cursor: default;

                background: #173a3d;

                border-color: #6b938a;
            }

            #island-map .pin.here {
                background: #ffdda0;

                color: #183333;

                font-weight: bold;

                box-shadow:
                    0 0 18px #ffda8880;
            }

            #island-map button[aria-pressed=true] {
                outline: 2px solid #fff;

                outline-offset: 2px;
            }

            #island-map .list {
                line-height: 1.8;

                white-space: pre-line;

                color: #d4ebe3;

                padding: 12px;

                background: #081e2380;

                border-radius: 6px;
            }

            #island-map .legend {
                font-size: 12px;

                color: #b9c8b7;

                text-align: center;

                margin: 12px 0;
            }

            @media (max-width: 480px) {
                #island-map {
                    padding: 10px;
                }

                #island-map .pin {
                    font-size: 11px;
                    padding: 4px;
                }

                #island-map .bar strong {
                    font-size: 17px;
                }

                #island-map .list {
                    font-size: 14px;
                }

                #island-map .sea {
                    min-height: 320px;
                }
            }
        </style>

        <div class="bar">
            <strong>섬 지도</strong>

            <span></span>

            <button type="button">
                닫기
            </button>
        </div>

        <div class="sea">
            <svg
                viewBox="0 0 500 340"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient
                        id="tfi-land"
                        x2="0.8"
                        y2="1"
                    >
                        <stop stop-color="#426c58"/>

                        <stop
                            offset="1"
                            stop-color="#91a178"
                        />
                    </linearGradient>
                </defs>

                <path
                    id="tfi-shore"
                    d="
                        M64 93
                        Q70 40 165 54
                        L208 72
                        Q280 5 302 29
                        L322 79
                        Q417 68 408 142
                        L367 162
                        Q296 176 330 231
                        L278 263
                        Q208 242 205 297
                        L133 309
                        L78 258
                        Q119 216 64 188
                        L97 136Z

                        M352 254
                        L390 230
                        L449 269
                        L406 309
                        L364 297Z
                    "
                    fill="url(#tfi-land)"
                    stroke="#74bfba"
                    stroke-width="14"
                    stroke-linejoin="round"
                />

                <use
                    href="#tfi-shore"
                    style="opacity:.25"
                    transform="translate(10 7) scale(.96)"
                />

                <path
                    d="
                        M147 162
                        l40-65
                        39 65
                        m-19-10
                        44-69
                        49 71
                        M160 216
                        q53-77
                        99-23
                        t52-9
                    "
                    stroke="#e6d9ac"
                    opacity=".45"
                    fill="none"
                    stroke-width="3"
                />

                <text
                    x="450"
                    y="42"
                    fill="#e8d7ae"
                    font-size="20"
                >N</text>

                <path
                    d="M457 48l-7 29 7-6 7 6Z"
                    fill="#e8d7ae"
                />
            </svg>
        </div>

        <div class="legend">
            ◆ 현재 위치　 · 방문 지역　 ? 미탐험 지역
        </div>

        <div
            class="list"
            aria-live="polite"
        ></div>
    `;

    const detailed = document.createElement("section");

    detailed.className = "detail-map-panel";

    detailed.setAttribute(
        "aria-label","상세 탐험 기록"
    );

    d.append(detailed);

    document.body.append(d);

    d.querySelector("button").onclick = () => {
        d.close();
    };

    const sea = d.querySelector(".sea");

    function toggle() {
        if (d.open) {
            d.close();
            return;
        }

        if (blocked()) {
            return;
        }

        const {
            groups,
            count,
            total
        } = buildMap(gameState);

        const percentage = Math.round(
            count / total * 100
        );

        d.querySelector("span").textContent =
            "방문 " +
            count +
            " / " +
            total +
            " (" +
            percentage +
            "%)";

        sea.querySelectorAll("button")
            .forEach(button => button.remove());

        d.querySelector(".list").textContent = "";

        for (const group of groups) {
            const pin =
                document.createElement("button");

            pin.type = "button";

            pin.className =
                "pin" +
                (group.current ? " here" : "");

            pin.style.left = group.x + "%";
            pin.style.top = group.y + "%";

            pin.disabled = !group.places.length;

            pin.textContent = pin.disabled
                ? "?"
                : (group.current ? "◆ " : "") +
                    group.title;

            pin.setAttribute(
                "aria-label",
                (group.current ? "현재 지역 " : "") +
                group.title
            );

            sea.append(pin);

            pin.onclick = () => {
                sea.querySelectorAll("button")
                    .forEach(button => {
                        button.setAttribute(
                            "aria-pressed",
                            String(button === pin)
                        );
                    });

                d.querySelector(".list").textContent =
                    group.title +
                    "  " +
                    group.places.length +
                    " / " +
                    group.total +
                    "\n" +

                    group.places.map(place =>
                        (
                            place.current
                                ? "◆ 현재 위치 · "
                                : "· "
                        ) +
                        place.name
                    ).join("\n");
            };
        }

        sea.querySelector(".here")?.click();

        renderDetailedMap(detailed,gameState);

        d.showModal();

        d.scrollTop = 0;
    }

    btn.onclick = toggle;

    document.addEventListener(
        "keydown",
        event => {
            if (
                event.key.toLowerCase() === "m" &&
                !event.repeat &&
                !event.ctrlKey &&
                !event.altKey &&
                !event.metaKey &&
                !event.isComposing &&
                !event.target.closest?.(
                    "input,textarea,[contenteditable]"
                )
            ) {
                toggle();
            }

            if (d.open) {
                event.stopImmediatePropagation();
            }
        },
        true
    );
}
