import {
    getBalancePuzzle,
    canUseBalancePuzzle,
    isBalancePuzzleSolved,
    createBalanceConfiguration,
    rotateBalanceRing,
    getBalanceStatus
} from "../systems/balance-puzzle.js";

let panel = null;

const SVG_NS = "http://www.w3.org/2000/svg";

function svgElement(tag, attributes = {}) {
    const element = document.createElementNS(
        SVG_NS,
        tag
    );

    for (const [key, value] of Object.entries(attributes)) {
        element.setAttribute(key, String(value));
    }

    return element;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function createButton(text, className, callback) {
    const button = createElement(
        "button",
        className,
        text
    );

    button.type = "button";

    button.addEventListener("click", callback);

    return button;
}

function initializePanel() {
    if (panel) {
        return;
    }

    panel = createElement(
        "div",
        "balance-puzzle-overlay"
    );

    panel.id = "balance-puzzle-panel";

    panel.hidden = true;

    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute(
        "aria-label",
        "섬의 균형 장치"
    );

    document.getElementById("scene")
        .appendChild(panel);
}

export function isBalancePuzzleOpen() {
    return Boolean(panel && !panel.hidden);
}

export function closeBalancePuzzle() {
    if (!panel) {
        return;
    }

    panel.hidden = true;
    panel.replaceChildren();
}

function createDeviceGraphic(
    puzzle,
    configuration,
    status
) {
    const svg = svgElement("svg", {
        viewBox: "0 0 340 340",
        class: "balance-device-graphic",
        "aria-hidden": "true"
    });

    svg.appendChild(
        svgElement("circle", {
            cx: 170,
            cy: 170,
            r: 155,
            fill: "#192620",
            stroke: "#8b8061",
            "stroke-width": 2
        })
    );

    const radii = [132, 101, 70, 39];

    for (let i = 0; i < puzzle.rings.length; i++) {
        const radius = radii[i];

        const aligned = status.aligned[i];

        svg.appendChild(
            svgElement("circle", {
                cx: 170,
                cy: 170,
                r: radius,
                fill: "none",

                stroke: aligned
                    ? "#608e77"
                    : "#504d40",

                "stroke-width": 23
            })
        );

        svg.appendChild(
            svgElement("circle", {
                cx: 170,
                cy: 170,
                r: radius + 12,
                fill: "none",
                stroke: "#968566",
                "stroke-width": 0.8
            })
        );

        for (
            let j = 0;
            j < puzzle.positions;
            j++
        ) {
            const angle =
                (
                    j +
                    configuration[i]
                ) * Math.PI / 2;

            const x =
                170 + radius * Math.sin(angle);

            const y =
                170 - radius * Math.cos(angle);

            svg.appendChild(
                svgElement("circle", {
                    cx: x,
                    cy: y,
                    r: 10,
                    fill: "#24372e",
                    stroke: "#b8a477",
                    "stroke-width": 1
                })
            );

            const symbol = svgElement("text", {
                x,
                y: y + 4,
                "text-anchor": "middle",
                "font-size": 14,
                fill: "#e4d5b0"
            });

            symbol.textContent =
                puzzle.rings[j].glyph;

            svg.appendChild(symbol);
        }

        svg.appendChild(
            svgElement("circle", {
                cx: 170,
                cy: 170 - radius,
                r: 13,
                fill: "none",

                stroke: aligned
                    ? "#b5f2cc"
                    : "#d5b978",

                "stroke-width": 2
            })
        );
    }

    svg.appendChild(
        svgElement("circle", {
            cx: 170,
            cy: 170,
            r: 21,

            fill: status.solved
                ? "#9ee8be"
                : "#354d42",

            stroke: "#c2b28b",
            "stroke-width": 2
        })
    );

    svg.appendChild(
        svgElement("path", {
            d: "M170 155 L185 170 L170 185 L155 170 Z",

            fill: status.solved
                ? "#e4ffe8"
                : "#789b89"
        })
    );

    svg.appendChild(
        svgElement("path", {
            d: "M162 7 L178 7 L170 20 Z",
            fill: "#e1cb94"
        })
    );

    return svg;
}

export function openBalancePuzzle(
    puzzleId,
    onSubmit
) {
    const puzzle = getBalancePuzzle(puzzleId);

    if (
        !puzzle ||
        !canUseBalancePuzzle(puzzleId) ||
        isBalancePuzzleSolved(puzzleId)
    ) {
        return false;
    }

    initializePanel();

    let configuration =
        createBalanceConfiguration(puzzleId);

    let moveCount = 0;

    const history = [];

    function render() {
        const status = getBalanceStatus(
            puzzleId,
            configuration
        );

        panel.replaceChildren();

        const windowElement = createElement(
            "div",
            "balance-window"
        );

        const header = createElement(
            "div",
            "balance-header"
        );

        header.append(
            createElement(
                "h2",
                "",
                puzzle.title
            ),

            createButton(
                "×",
                "balance-close",
                closeBalancePuzzle
            )
        );

        const description = createElement(
            "p",
            "balance-description",
            puzzle.description
        );

        const body = createElement(
            "div",
            "balance-body"
        );

        const graphic = createDeviceGraphic(
            puzzle,
            configuration,
            status
        );

        const controlArea = createElement(
            "div",
            "balance-control-area"
        );

        const progress = createElement(
            "div",
            "balance-progress",

            `정렬된 고리 ${status.alignedCount}/${status.total}`
        );

        const moves = createElement(
            "div",
            "balance-moves",

            `조작 횟수: ${moveCount}`
        );

        const controls = createElement(
            "div",
            "balance-controls"
        );

        puzzle.rings.forEach((ring, index) => {
            const control = createButton(
                `↻ ${ring.glyph} ${ring.name}`,

                status.aligned[index]
                    ? "balance-control aligned"
                    : "balance-control",

                () => {
                    const next = rotateBalanceRing(
                        puzzleId,
                        configuration,
                        index
                    );

                    if (!next) {
                        return;
                    }

                    history.push([
                        ...configuration
                    ]);

                    configuration = next;

                    moveCount++;

                    render();
                }
            );

            const stateLabel = createElement(
                "span",
                "balance-control-status",

                status.aligned[index]
                    ? "정렬 완료"
                    : "미정렬"
            );

            control.appendChild(stateLabel);

            controls.appendChild(control);
        });

        const help = createElement(
            "p",
            "balance-help",

            "하나의 고리를 회전시키면 연결된 고리도 함께 움직인다."
        );

        const feedback = createElement(
            "p",
            status.solved
                ? "balance-feedback solved"
                : "balance-feedback",

            status.solved
                ? "모든 에너지 흐름이 정렬되었다."
                : "네 고리의 에너지를 정렬해야 한다."
        );

        feedback.setAttribute(
            "aria-live",
            "polite"
        );

        const actions = createElement(
            "div",
            "balance-actions"
        );

        const undoButton = createButton(
            "되돌리기",
            "balance-action",

            () => {
                if (history.length === 0) {
                    return;
                }

                configuration = history.pop();

                moveCount = Math.max(
                    0,
                    moveCount - 1
                );

                render();
            }
        );

        undoButton.disabled =
            history.length === 0;

        const resetButton = createButton(
            "초기화",
            "balance-action",

            () => {
                configuration =
                    createBalanceConfiguration(
                        puzzleId
                    );

                history.length = 0;

                moveCount = 0;

                render();
            }
        );

        const submitButton = createButton(
            "장치 활성화",
            "balance-action primary",

            () => {
                const result = onSubmit(
                    puzzleId,
                    [...configuration]
                );

                if (result.success) {
                    closeBalancePuzzle();
                } else {
                    feedback.textContent =
                        result.message;
                }
            }
        );

        submitButton.disabled = !status.solved;

        actions.append(
            undoButton,
            resetButton,
            submitButton
        );

        controlArea.append(
            progress,
            moves,
            controls,
            help,
            feedback,
            actions
        );

        body.append(
            graphic,
            controlArea
        );

        windowElement.append(
            header,
            description,
            body
        );

        panel.appendChild(windowElement);

        panel.hidden = false;
    }

    render();

    return true;
}