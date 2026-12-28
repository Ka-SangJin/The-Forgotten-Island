import {
    availableEndings,
    getEndingProgress
} from "../data/island-endings.js";

import { gameState } from "../core/state.js";

import {
    getEndingPresentation,
    getEndingCollection,
    hasCompletedExpansion,
    recordEnding
} from "../data/finale-expansion.js";

export function openFinale({
    clues,
    onFinish
}) {
    if (
        document.getElementById("island-finale") ||
        document.querySelector("dialog[open]")
    ) return;

    const s = gameState;
    const choices = availableEndings(clues);
    const progress = getEndingProgress(clues);

    const box = document.createElement("dialog");

    box.id = "island-finale";
    box.setAttribute(
        "aria-labelledby",
        "finale-heading"
    );

    box.innerHTML = `
        <style>
            #island-finale::backdrop {
                background:#02070dec;
                backdrop-filter:blur(6px);
            }

            #island-finale {
                box-sizing:border-box;
                width:min(94vw,820px);
                max-height:94dvh;
                overflow:auto;
                padding:clamp(16px,4vw,32px);
                text-align:center;
                background:
                    radial-gradient(
                        ellipse at top,
                        #263f4b,
                        #09141f 75%
                    );
                border:1px solid #b8a881;
                color:#f4ebd3;
                border-radius:12px;
                font-family:Georgia,"Batang",serif;
                word-break:keep-all;
                scrollbar-width:thin;
            }

            #island-finale small {
                letter-spacing:.22em;
                color:#dcc18b;
            }

            #island-finale h2 {
                font-size:clamp(24px,5vw,36px);
                font-weight:normal;
                margin:16px 0;
            }

            #island-finale p {
                white-space:pre-line;
                line-height:1.95;
                color:#d1dfdf;
                max-width:620px;
                margin:20px auto;
            }

            #island-finale .ending-art {
                width:100%;
                max-height:46dvh;
                object-fit:contain;
                border-radius:8px;
                box-shadow:0 12px 36px #0008;
                margin:12px auto;
                animation:islandEndingReveal 1.3s ease both;
            }

            #island-finale .ending-art[hidden] {
                display:none;
            }

            #island-finale button {
                display:block;
                width:100%;
                min-height:46px;
                margin-top:10px;
                border:1px solid #769894;
                background:#102733;
                color:inherit;
                font:inherit;
                padding:12px;
                cursor:pointer;
                touch-action:manipulation;
                border-radius:6px;
            }

            #island-finale button:is(
                :hover,:focus-visible
            ) {
                background:#305757;
            }

            #island-finale .memory-progress {
                color:#d9c58f;
                font-size:14px;
                margin:12px auto;
            }

            #island-finale .memory-progress[hidden] {
                display:none;
            }

            #island-finale .memory-dots {
                display:flex;
                justify-content:center;
                gap:8px;
                margin:10px 0;
            }

            #island-finale .memory-dot {
                width:12px;
                height:12px;
                border:1px solid #a59a7b;
                transform:rotate(45deg);
                background:#17232d;
            }

            #island-finale .memory-dot.found {
                background:#e5cc8c;
                box-shadow:0 0 10px #e5cc8c88;
            }

            @keyframes islandEndingReveal {
                from {
                    opacity:0;
                    transform:translateY(8px);
                }

                to {
                    opacity:1;
                    transform:translateY(0);
                }
            }

            @media(prefers-reduced-motion:reduce) {
                #island-finale .ending-art {
                    animation:none;
                }
            }
        </style>

        <small class="finale-label">
            THE FORGOTTEN ISLAND
        </small>

        <h2 id="finale-heading"></h2>

        <img class="ending-art" alt="" hidden>

        <p class="story"></p>

        <section class="memory-progress" hidden>
            <div class="memory-count"></div>
            <div class="memory-dots"></div>
        </section>

        <div class="finale-buttons"></div>
    `;

    const buttons = box.querySelector(".finale-buttons");
    const art = box.querySelector(".ending-art");
    const label = box.querySelector(".finale-label");
    const memory = box.querySelector(".memory-progress");

    let result = null;
    let closed = false;

    function button(text,action) {
        const element = document.createElement("button");

        element.type = "button";
        element.textContent = text;
        element.onclick = action;

        buttons.append(element);
    }

    function page(title,text,options={}) {
        box.querySelector("h2").textContent = title;
        box.querySelector(".story").textContent = text;

        label.textContent =
            options.label || "THE FORGOTTEN ISLAND";

        if (options.image) {
            art.src = options.image;
            art.alt = title;
            art.hidden = false;
        } else {
            art.hidden = true;
            art.removeAttribute("src");
        }

        memory.hidden = !options.showProgress;

        buttons.replaceChildren();
        box.scrollTop = 0;
    }

    function focusFirst() {
        if (box.open) {
            buttons.firstElementChild?.focus({
                preventScroll:true
            });
        }
    }

    function renderMemoryProgress() {
        box.querySelector(".memory-count").textContent =
            `되찾은 기억 ${progress.count} / ${progress.total}`;

        const dots = box.querySelector(".memory-dots");

        dots.replaceChildren();

        for (let i=0;i<progress.total;i++) {
            const dot = document.createElement("span");

            dot.className = "memory-dot" +
                (i<progress.count ? " found" : "");

            dot.setAttribute("aria-hidden","true");

            dots.appendChild(dot);
        }
    }

    function close() {
        if (closed) return;

        closed = true;

        box.close();
        box.remove();

        if (result) {
            recordEnding(s,result.id);
            onFinish?.(result.id);
        }
    }

    function showCredits() {
        const collection = getEndingCollection(s);

        const count = collection.filter(
            entry => entry.unlocked ||
                entry.id === result?.id
        ).length;

        page(
            "The Forgotten Island",
            [
                "잊혀진 섬",
                "",
                "당신의 선택으로 하나의 이야기가 완성되었습니다.",
                "",
                `발견한 엔딩: ${count} / 3`,
                "",
                "Thank you for playing."
            ].join("\n"),
            {
                label:"CREDITS",
                image:"./assets/endings/credits_background.webp"
            }
        );

        button("끝내기",close);
        focusFirst();
    }

    function showEnding(ending) {
        result = ending;

        const presentation =
            getEndingPresentation(ending,s);

        page(
            presentation.title,
            presentation.text,
            {
                label:presentation.label,
                image:presentation.image
            }
        );

        if (presentation.epilogue) {
            button("그 이후의 이야기",() => {
                page(
                    "그 이후",
                    presentation.epilogue,
                    {
                        label:"EPILOGUE",
                        image:presentation.image
                    }
                );

                button("크레딧",showCredits);
                focusFirst();
            });
        } else {
            button("크레딧",showCredits);
        }

        focusFirst();
    }

    function choose() {
        let text =
            "파도 소리가 멎었다. 수호자의 손바닥 위로 작은 불빛이 떠올랐다.";

        if (hasCompletedExpansion(s)) {
            text +=
                "\n\n별빛 성소와 마지막 해안에서 되찾은 기억들이 하나로 이어졌다.";
        }

        if (!progress.ready) {
            text +=
                "\n\n아직 섬 곳곳에 되찾지 못한 기억이 남아 있다.";
        } else {
            text +=
                "\n\n일곱 개의 기억이 모두 하나로 이어졌다.";
        }

        page(
            "섬의 중심부",
            text,
            {showProgress:true}
        );

        renderMemoryProgress();

        for (const ending of choices) {
            button(ending.choice,() => {
                page(
                    "마지막 선택",
                    ending.choice +
                    "\n이대로 결말을 볼까?"
                );

                button("다시 생각한다",choose);

                button("결정한다",() => {
                    showEnding(ending);
                });

                focusFirst();
            });
        }

        button("탐험으로 돌아간다",close);

        focusFirst();
    }

    box.oncancel = event => {
        event.preventDefault();

        if (!result) {
            close();
        }
    };

    box.onkeydown = event => {
        event.stopPropagation();
    };

    choose();

    document.body.append(box);
    box.showModal();

    focusFirst();
}