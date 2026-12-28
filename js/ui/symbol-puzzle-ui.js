import {
    symbols
} from "../data/symbol-puzzles.js";

import {
    getSymbolPuzzle,
    isSymbolPuzzleSolved
} from "../systems/symbol-puzzle.js";

let panel = null;

let currentPuzzle = null;

let sequence = [];

let submitCallback = null;

let feedback = "";

function initializePanel() {
    if (panel) {
        return;
    }

    panel = document.createElement("div");

    panel.id = "symbol-puzzle-panel";

    panel.hidden = true;

    document.getElementById("scene")
        .appendChild(panel);
}

export function isSymbolPuzzleOpen() {
    return Boolean(panel && !panel.hidden);
}

export function closeSymbolPuzzle() {
    if (panel) {
        panel.hidden = true;
    }

    currentPuzzle = null;

    sequence = [];

    feedback = "";

    submitCallback = null;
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

function renderPuzzle() {
    if (!currentPuzzle) {
        return;
    }

    panel.replaceChildren();

    const window =
        document.createElement("div");

    window.className = "symbol-puzzle-window";

    const header =
        document.createElement("div");

    header.className = "symbol-puzzle-header";

    const title =
        document.createElement("h2");

    title.textContent = currentPuzzle.title;

    const closeButton = createButton(
        "×",
        "symbol-puzzle-close",
        closeSymbolPuzzle
    );

    closeButton.setAttribute(
        "aria-label",
        "문양 장치 닫기"
    );

    header.append(title, closeButton);

    const description =
        document.createElement("p");

    description.className =
        "symbol-puzzle-description";

    description.textContent =
        currentPuzzle.description;

    const slots =
        document.createElement("div");

    slots.className = "symbol-puzzle-slots";

    for (
        let index = 0;
        index < currentPuzzle.answer.length;
        index++
    ) {
        const slot =
            document.createElement("div");

        slot.className = "symbol-puzzle-slot";

        const selectedSymbol =
            symbols[sequence[index]];

        slot.textContent =
            selectedSymbol?.glyph ?? "·";

        if (selectedSymbol) {
            slot.classList.add("filled");
        }

        slots.appendChild(slot);
    }

    const symbolGrid =
        document.createElement("div");

    symbolGrid.className = "symbol-puzzle-grid";

    for (
        const symbolId of
        currentPuzzle.availableSymbols
    ) {
        const symbol = symbols[symbolId];

        const button =
            document.createElement("button");

        button.type = "button";

        button.className = "symbol-choice";

        button.disabled =
            sequence.length >=
            currentPuzzle.answer.length;

        const glyph =
            document.createElement("span");

        glyph.className = "symbol-glyph";

        glyph.textContent = symbol.glyph;

        const name =
            document.createElement("span");

        name.className = "symbol-name";

        name.textContent = symbol.name;

        button.append(glyph, name);

        button.addEventListener("click", () => {
            if (
                sequence.length >=
                currentPuzzle.answer.length
            ) {
                return;
            }

            sequence.push(symbolId);

            feedback = "";

            renderPuzzle();
        });

        symbolGrid.appendChild(button);
    }

    const actions =
        document.createElement("div");

    actions.className = "symbol-puzzle-actions";

    const resetButton = createButton(
        "초기화",
        "symbol-action",
        () => {
            sequence = [];

            feedback = "";

            renderPuzzle();
        }
    );

    const undoButton = createButton(
        "한 칸 취소",
        "symbol-action",
        () => {
            sequence.pop();

            feedback = "";

            renderPuzzle();
        }
    );

    undoButton.disabled =
        sequence.length === 0;

    const submitButton = createButton(
        "입력 확인",
        "symbol-action submit",
        () => {
            if (!submitCallback) {
                return;
            }

            const result = submitCallback(
                currentPuzzle.id,
                [...sequence]
            );

            if (result?.success) {
                closeSymbolPuzzle();

                return;
            }

            feedback =
                result?.message ??
                "아무런 반응이 없다.";

            sequence = [];

            renderPuzzle();
        }
    );

    submitButton.disabled =
        sequence.length !==
        currentPuzzle.answer.length;

    actions.append(
        resetButton,
        undoButton,
        submitButton
    );

    const message =
        document.createElement("p");

    message.className =
        "symbol-puzzle-feedback";

    message.textContent = feedback;

    message.setAttribute(
        "aria-live",
        "polite"
    );

    window.append(
        header,
        description,
        slots,
        symbolGrid,
        actions,
        message
    );

    panel.appendChild(window);
}

export function openSymbolPuzzle(
    puzzleId,
    onSubmit
) {
    const puzzle = getSymbolPuzzle(puzzleId);

    if (!puzzle) {
        return false;
    }

    if (isSymbolPuzzleSolved(puzzleId)) {
        return false;
    }

    initializePanel();

    currentPuzzle = puzzle;

    sequence = [];

    feedback = "";

    submitCallback = onSubmit;

    renderPuzzle();

    panel.hidden = false;

    return true;
}