import { gameState } from "../core/state.js";

import {
    sigils,
    symbols,
    getInstalledSigils,
    installSigil,
    getRings,
    canOperate,
    turnRing,
    resetRings,
    activateStarlight,
    completeLastShore
} from "../systems/starlight.js";

const glyphs = [
    "☀","☾","✦","≈",
    "♧","▲","≋","◇"
];

const names = {
    solar_sigil:"태양의 인장",
    lunar_sigil:"달의 인장",
    stellar_sigil:"별의 인장"
};

function dialog(id,title,content) {
    const d = document.createElement("dialog");

    d.id = id;
    d.setAttribute("aria-label",title);

    d.innerHTML = `
        <style>
        #${id}::backdrop {
            background:#050b1ce8;
            backdrop-filter:blur(6px);
        }

        #${id} {
            box-sizing:border-box;
            width:min(94vw,760px);
            max-height:94dvh;
            overflow:auto;
            padding:18px;
            border:1px solid #c9b782;
            border-radius:16px;
            color:#edf1fa;
            background:radial-gradient(
                ellipse at top,#283c64,#080e1d
            );
            text-align:center;
        }

        #${id} img {
            width:100%;
            max-height:28dvh;
            object-fit:contain;
            border-radius:8px;
        }

        #${id} button {
            font:inherit;
            color:#edf1fa;
            background:#263957;
            border:1px solid #c9b782;
            border-radius:8px;
            padding:11px;
            cursor:pointer;
            touch-action:manipulation;
        }

        #${id} .actions {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:8px;
        }

        #${id} .status {
            min-height:42px;
            color:#b8d9ff;
        }

        #${id} .sigils {
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:10px;
            margin:12px auto;
        }

        #${id} .sigil {
            border:1px solid #6f88a8;
            border-radius:10px;
            padding:8px;
            background:#15243c;
        }

        #${id} .sigil img {
            width:60px;
            height:60px;
        }

        #${id} .rings {
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:16px;
            margin:16px auto;
        }

        #${id} .ring {
            display:grid;
            justify-items:center;
            gap:8px;
        }

        #${id} .dial {
            display:grid;
            place-items:center;
            width:clamp(85px,26vw,140px);
            aspect-ratio:1;
            border:6px double #c9b782;
            border-radius:50%;
            background:radial-gradient(
                circle,#3a5379,#142039
            );
            box-shadow:0 0 20px #8ac9ff33;
        }

        #${id} .glyph {
            font-size:clamp(36px,10vw,68px);
            color:#f4df9f;
        }

        #${id} .story {
            line-height:1.9;
            max-width:580px;
            margin:20px auto;
            word-break:keep-all;
        }
        </style>

        <h2>${title}</h2>
        ${content}
    `;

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

    d.querySelector(".close")?.addEventListener(
        "click",() => d.close()
    );

    document.body.appendChild(d);

    return d;
}

function blocked(engine) {
    return engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]");
}

export function openStarlightPanel(engine) {
    const s = gameState;

    if (
        blocked(engine) ||
        s.currentScene !== "starlight_sanctuary" ||
        s.flags.starlightActivated
    ) return;

    if (getInstalledSigils(s).length < 3) {
        if (installSigil(s)) {
            engine.render();
            engine.onCheckpoint?.();
        }

        const installed = getInstalledSigils(s);

        if (installed.length < 3) {
            const missing = sigils
                .filter(id => !installed.includes(id))
                .map(id => names[id])
                .join(", ");

            engine.showMessage(
                `설치된 인장 ${installed.length}/3. 남은 인장: ${missing}`
            );

            return;
        }
    }

    if (s.environment.timeOfDay !== "night") {
        engine.showMessage(
            "세 인장이 공명한다. 성소를 깨우려면 별빛이 필요하다."
        );
        return;
    }

    if (!canOperate(s)) return;

    const d = dialog(
        "starlight-dialog",
        "별빛 성소의 봉인",
        `
        <img
            src="./assets/backgrounds/starlight/starlight_altar_detail.webp"
            alt="세 인장과 회전 고리가 있는 제단"
        >

        <div class="sigils">
            ${sigils.map(id => `
                <div class="sigil">
                    <img
                        src="./assets/items/${id}.webp"
                        alt="${names[id]}"
                    >
                    <div>${names[id]}</div>
                    <small>공명 완료</small>
                </div>
            `).join("")}
        </div>

        <p>길을 비추는 것과 영원히 남겨야 할 것을 맞추자.</p>

        <div class="rings"></div>

        <p class="status" aria-live="polite">
            세 인장이 별빛에 반응하고 있다.
        </p>

        <div class="actions">
            <button type="button" class="reset">초기화</button>
            <button type="button" class="activate">성소 활성화</button>
            <button type="button" class="close">닫기</button>
        </div>
        `
    );

    const rings = d.querySelector(".rings");
    const status = d.querySelector(".status");
    const units = [];

    function render() {
        const values = getRings(s);

        units.forEach((unit,i) => {
            unit.querySelector(".glyph").textContent =
                glyphs[values[i]];

            unit.querySelector(".reading").textContent =
                symbols[values[i]];

            unit.querySelector("button").setAttribute(
                "aria-label",
                `${i===0?"바깥":"안쪽"} 고리: ${symbols[values[i]]}`
            );
        });
    }

    for (let i=0;i<2;i++) {
        const unit = document.createElement("div");

        unit.className = "ring";

        unit.innerHTML = `
            <strong>${i===0?"바깥 고리":"안쪽 고리"}</strong>

            <button type="button" class="dial">
                <span class="glyph"></span>
            </button>

            <span class="reading"></span>
        `;

        unit.querySelector("button").onclick = () => {
            if (gameState !== s) return;

            if (turnRing(s,i)) {
                render();
                engine.onCheckpoint?.();

                status.textContent =
                    "고리의 문양이 바뀌었다.";
            }
        };

        units.push(unit);
        rings.appendChild(unit);
    }

    d.querySelector(".reset").onclick = () => {
        if (gameState !== s) return;

        if (resetRings(s)) {
            render();
            engine.onCheckpoint?.();

            status.textContent =
                "두 고리를 초기화했다.";
        }
    };

    d.querySelector(".activate").onclick = () => {
        if (gameState !== s) return;

        if (!activateStarlight(s)) {
            status.textContent =
                "별빛과 기억의 문양이 일치하지 않는다.";
            return;
        }

        d.close();
        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "세 인장이 빛나고 성소가 깨어난다. 마지막 해안으로 이어지는 길이 열렸다.",
            8500
        );
    };

    render();
    d.showModal();
}

export function openLastShoreMemory(engine) {
    const s = gameState;

    if (
        blocked(engine) ||
        s.currentScene !== "last_shore" ||
        !s.flags.starlightActivated ||
        s.flags.lastShoreCompleted
    ) return;

    if (!s.discoveredClues.includes("last_shore_record")) {
        engine.showMessage(
            "해안에 남겨진 마지막 기록을 먼저 읽어 보자."
        );
        return;
    }

    const d = dialog(
        "last-shore-dialog",
        "잊혀지지 않는 기억",
        `
        <img
            src="./assets/backgrounds/last-shore/last_shore.webp"
            alt="석양이 비치는 마지막 해안"
        >

        <div class="story">
            <p>처음 이 섬에 도착했을 때는 아무것도 알지 못했다.</p>

            <p>버려진 집과 멈춘 시계, 오래된 기록과 이름들.</p>

            <p>누군가의 일상이었던 장소들은 시간이 흐르면서 기억이 되었다.</p>

            <p>수호자는 그 기억들이 사라지지 않도록 오랫동안 섬을 지켜왔다.</p>

            <p>하지만 기억을 지키는 것과 시간을 멈추는 것은 같은 일이 아니었다.</p>

            <p>이제 섬은 새로운 선택을 기다리고 있다.</p>
        </div>

        <div class="actions">
            <button type="button" class="complete">
                기억을 간직한다
            </button>

            <button type="button" class="close">
                돌아가기
            </button>
        </div>
        `
    );

    d.querySelector(".complete").onclick = () => {
        if (gameState !== s) return;

        if (!completeLastShore(s)) return;

        d.close();
        engine.render();
        engine.onCheckpoint?.();

        engine.showMessage(
            "섬의 마지막 기억을 마음에 간직했다. 이제 수호자에게 돌아갈 시간이다.",
            8500
        );
    };

    d.showModal();
}