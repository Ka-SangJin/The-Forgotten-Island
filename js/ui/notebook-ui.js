import {
    getDiscoveredClues
} from "../systems/clues.js";

let panel = null;
let selectedClueId = null;

function initializeNotebook() {
    if (panel) {
        return;
    }

    panel = document.createElement("div");

    panel.id = "notebook-panel";

    panel.hidden = true;

    document.getElementById("scene")
        .appendChild(panel);
}

export function isNotebookOpen() {
    return Boolean(panel && !panel.hidden);
}

export function closeNotebook() {
    if (panel) {
        panel.hidden = true;
    }
}

export function openNotebook(clueId = null) {
    initializeNotebook();

    const discovered = getDiscoveredClues();

    if (clueId) {
        selectedClueId = clueId;
    }

    if (!discovered.some(
        clue => clue.id === selectedClueId
    )) {
        selectedClueId =
            discovered[0]?.id ?? null;
    }

    panel.replaceChildren();

    const notebook =
        document.createElement("div");

    notebook.className = "notebook-window";

    const header =
        document.createElement("div");

    header.className = "notebook-header";

    const title =
        document.createElement("h2");

    title.textContent = "탐험 기록";

    const count =
        document.createElement("span");

    count.textContent =
        `발견한 단서 ${discovered.length}개`;

    const close =
        document.createElement("button");

    close.type = "button";

    close.className = "notebook-close";

    close.textContent = "×";

    close.setAttribute(
        "aria-label",
        "탐험 기록 닫기"
    );

    close.addEventListener(
        "click",
        closeNotebook
    );

    header.append(title, count, close);

    const pages =
        document.createElement("div");

    pages.className = "notebook-pages";

    const sidebar =
        document.createElement("div");

    sidebar.className = "notebook-sidebar";

    const content =
        document.createElement("div");

    content.className = "notebook-content";

    for (const clue of discovered) {
        const button =
            document.createElement("button");

        button.type = "button";

        button.className = "notebook-entry";

        if (clue.id === selectedClueId) {
            button.classList.add("selected");
        }

        const name =
            document.createElement("strong");

        name.textContent = clue.title;

        const location =
            document.createElement("small");

        location.textContent = clue.location;

        button.append(name, location);

        button.addEventListener("click", () => {
            openNotebook(clue.id);
        });

        sidebar.appendChild(button);
    }

    const selected = discovered.find(
        clue => clue.id === selectedClueId
    );

    if (selected) {
        const heading =
            document.createElement("h3");

        heading.textContent = selected.title;

        const location =
            document.createElement("div");

        location.className = "notebook-location";

        location.textContent = selected.location;

        const text =
            document.createElement("p");

        text.className = "notebook-text";

        text.textContent = selected.content;

        content.append(
            heading,
            location,
            text
        );

    } else {
        const empty =
            document.createElement("p");

        empty.textContent =
            "아직 발견한 기록이 없다.";

        content.appendChild(empty);
    }

    pages.append(sidebar, content);

    notebook.append(header, pages);

    panel.appendChild(notebook);

    panel.hidden = false;
}