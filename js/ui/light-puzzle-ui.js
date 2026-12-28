import {
    getLightPuzzle,
    isLightPuzzleSolved,
    canUseLightPuzzle,
    createMirrorState,
    rotateMirror,
    traceLight
} from "../systems/light-puzzle.js";

const SVG_NS =
    "http://www.w3.org/2000/svg";

const CELL_SIZE = 70;

let panel = null;
let currentPuzzle = null;
let mirrorState = {};
let submitCallback = null;
let feedback = "";

function createSvg(tag, attributes = {}) {
    const element =
        document.createElementNS(
            SVG_NS,
            tag
        );

    for (
        const [name, value] of
        Object.entries(attributes)
    ) {
        element.setAttribute(
            name,
            String(value)
        );
    }

    return element;
}

function createButton(
    text,
    className,
    onClick
) {
    const button =
        document.createElement("button");

    button.type = "button";
    button.textContent = text;
    button.className = className;

    button.addEventListener(
        "click",
        onClick
    );

    return button;
}

function initializePanel() {
    if (panel) {
        return;
    }

    panel = document.createElement("div");

    panel.id = "light-puzzle-panel";
    panel.hidden = true;

    document.getElementById("scene")
        .appendChild(panel);
}

export function isLightPuzzleOpen() {
    return Boolean(
        panel && !panel.hidden
    );
}

export function closeLightPuzzle() {
    if (panel) {
        panel.hidden = true;
    }

    currentPuzzle = null;
    mirrorState = {};
    submitCallback = null;
    feedback = "";
}

function center(value) {
    return (
        value * CELL_SIZE +
        CELL_SIZE / 2
    );
}

function renderBoard(result) {
    const width =
        currentPuzzle.columns * CELL_SIZE;

    const height =
        currentPuzzle.rows * CELL_SIZE;

    const svg = createSvg("svg", {
        viewBox: `0 0 ${width} ${height}`,
        class: "light-puzzle-board",
        role: "img",
        "aria-label": "빛 반사 퍼즐 보드"
    });

    for (
        let y = 0;
        y < currentPuzzle.rows;
        y++
    ) {
        for (
            let x = 0;
            x < currentPuzzle.columns;
            x++
        ) {
            svg.appendChild(
                createSvg("rect", {
                    x: x * CELL_SIZE,
                    y: y * CELL_SIZE,
                    width: CELL_SIZE,
                    height: CELL_SIZE,
                    class: "light-grid-cell"
                })
            );
        }
    }

    for (
        const obstacle of
        currentPuzzle.obstacles ?? []
    ) {
        svg.appendChild(
            createSvg("rect", {
                x: obstacle.x * CELL_SIZE + 5,
                y: obstacle.y * CELL_SIZE + 5,
                width: CELL_SIZE - 10,
                height: CELL_SIZE - 10,
                rx: 5,
                class: "light-obstacle"
            })
        );
    }

    const points = result.path.map(
        point =>
            `${center(point.x)},${center(point.y)}`
    ).join(" ");

    svg.appendChild(
        createSvg("polyline", {
            points,
            class: "light-beam-glow"
        })
    );

    svg.appendChild(
        createSvg("polyline", {
            points,
            class: "light-beam"
        })
    );

    svg.appendChild(
        createSvg("circle", {
            cx: center(currentPuzzle.source.x),
            cy: center(currentPuzzle.source.y),
            r: 17,
            class: "light-source"
        })
    );

    svg.appendChild(
        createSvg("circle", {
            cx: center(currentPuzzle.target.x),
            cy: center(currentPuzzle.target.y),
            r: 21,
            class: result.reachedTarget
                ? "light-target activated"
                : "light-target"
        })
    );

    svg.appendChild(
        createSvg("circle", {
            cx: center(currentPuzzle.target.x),
            cy: center(currentPuzzle.target.y),
            r: 9,
            class: result.reachedTarget
                ? "light-target-core activated"
                : "light-target-core"
        })
    );

    for (
        const [index, mirror] of
        currentPuzzle.mirrors.entries()
    ) {
        const cx = center(mirror.x);
        const cy = center(mirror.y);

        const group = createSvg("g", {
            class: "light-mirror",
            tabindex: 0,
            role: "button",
            "aria-label":
                `반사판 ${index + 1} 회전`
        });

        group.appendChild(
            createSvg("rect", {
                x: cx - 25,
                y: cy - 25,
                width: 50,
                height: 50,
                rx: 7,
                class: "light-mirror-base"
            })
        );

        const slash =
            mirrorState[mirror.id] === "slash";

        group.appendChild(
            createSvg("line", {
                x1: cx - 19,
                y1: cy + (slash ? 19 : -19),
                x2: cx + 19,
                y2: cy + (slash ? -19 : 19),
                class: "light-mirror-surface"
            })
        );

        const label = createSvg("text", {
            x: cx + 24,
            y: cy + 29,
            class: "light-mirror-label"
        });

        label.textContent = index + 1;

        group.appendChild(label);

        function rotate() {
            mirrorState = rotateMirror(
                mirrorState,
                mirror.id
            );

            feedback = "";

            renderPuzzle();
        }

        group.addEventListener(
            "click",
            rotate
        );

        group.addEventListener(
            "keydown",
            event => {
                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();

                    rotate();
                }
            }
        );

        svg.appendChild(group);
    }

    return svg;
}

function renderPuzzle() {
    if (!currentPuzzle) {
        return;
    }

    panel.replaceChildren();

    const result = traceLight(
        currentPuzzle.id,
        mirrorState
    );

    const window =
        document.createElement("div");

    window.className =
        "light-puzzle-window";

    const header =
        document.createElement("div");

    header.className =
        "light-puzzle-header";

    const title =
        document.createElement("h2");

    title.textContent =
        currentPuzzle.title;

    const closeButton = createButton(
        "×",
        "light-puzzle-close",
        closeLightPuzzle
    );

    closeButton.setAttribute(
        "aria-label",
        "광학 장치 닫기"
    );

    header.append(
        title,
        closeButton
    );

    const description =
        document.createElement("p");

    description.className =
        "light-puzzle-description";

    description.textContent =
        currentPuzzle.description;

    const board = renderBoard(result);

    const controls =
        document.createElement("div");

    controls.className =
        "light-mirror-controls";

    for (
        const [index, mirror] of
        currentPuzzle.mirrors.entries()
    ) {
        const button = createButton(
            `↻ 반사판 ${index + 1}`,
            "light-action",
            () => {
                mirrorState = rotateMirror(
                    mirrorState,
                    mirror.id
                );

                feedback = "";

                renderPuzzle();
            }
        );

        controls.appendChild(button);
    }

    const status =
        document.createElement("p");

    status.className =
        "light-puzzle-status";

    if (result.reachedTarget) {
        status.classList.add("activated");
    }

    status.textContent =
        feedback ||
        (
            result.reachedTarget
                ? "빛이 수신 장치에 도달했다."
                : "반사판을 회전시켜 빛을 연결하세요."
        );

    status.setAttribute(
        "aria-live",
        "polite"
    );

    const actions =
        document.createElement("div");

    actions.className =
        "light-puzzle-actions";

    const resetButton = createButton(
        "초기화",
        "light-action",
        () => {
            mirrorState =
                createMirrorState(
                    currentPuzzle.id
                );

            feedback = "";

            renderPuzzle();
        }
    );

    const submitButton = createButton(
        "장치 작동",
        "light-action submit",
        () => {
            if (!submitCallback) {
                return;
            }

            const submission =
                submitCallback(
                    currentPuzzle.id,
                    { ...mirrorState }
                );

            if (submission?.success) {
                closeLightPuzzle();

                return;
            }

            feedback =
                submission?.message ??
                "장치가 작동하지 않는다.";

            renderPuzzle();
        }
    );

    submitButton.disabled =
        !result.reachedTarget;

    actions.append(
        resetButton,
        submitButton
    );

    window.append(
        header,
        description,
        board,
        controls,
        status,
        actions
    );

    panel.appendChild(window);
}

export function openLightPuzzle(
    puzzleId,
    onSubmit
) {
    const puzzle =
        getLightPuzzle(puzzleId);

    if (
        !puzzle ||
        isLightPuzzleSolved(puzzleId) ||
        !canUseLightPuzzle(puzzleId)
    ) {
        return false;
    }

    initializePanel();

    currentPuzzle = puzzle;

    mirrorState =
        createMirrorState(puzzleId);

    submitCallback = onSubmit;

    feedback = "";

    renderPuzzle();

    panel.hidden = false;

    return true;
}