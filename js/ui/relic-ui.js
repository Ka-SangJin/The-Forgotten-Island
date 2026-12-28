import { relics } from "../data/relics.js";

import {
    hasRelic,
    getEnvironment
} from "../systems/environment.js";

let relicPanel = null;

function initializePanel() {
    if (relicPanel) {
        return;
    }

    relicPanel = document.createElement("div");

    relicPanel.id = "relic-panel";

    relicPanel.hidden = true;

    document.getElementById("scene")
        .appendChild(relicPanel);
}

export function closeRelicPanel() {
    if (relicPanel) {
        relicPanel.hidden = true;
    }
}

export function isRelicPanelOpen() {
    return Boolean(
        relicPanel && !relicPanel.hidden
    );
}

export function openRelicPanel(onActivate) {
    initializePanel();

    relicPanel.replaceChildren();

    const window =
        document.createElement("div");

    window.className = "relic-window";

    const header =
        document.createElement("div");

    header.className = "relic-header";

    const title =
        document.createElement("h2");

    title.textContent = "고대 유물 장치";

    const closeButton =
        document.createElement("button");

    closeButton.type = "button";

    closeButton.className = "relic-close";

    closeButton.textContent = "×";

    closeButton.setAttribute(
        "aria-label",
        "유물 장치 닫기"
    );

    closeButton.addEventListener(
        "click",
        closeRelicPanel
    );

    header.append(title, closeButton);

    const environment = getEnvironment();

    const status =
        document.createElement("div");

    status.className = "relic-environment";

    const timeText =
        environment.timeOfDay === "day"
            ? "낮"
            : "밤";

    const tideText =
        environment.tide === "high"
            ? "밀물"
            : "썰물";

    status.textContent =
        `현재 환경: ${timeText} · ${tideText}`;

    const description =
        document.createElement("p");

    description.className = "relic-description";

    description.textContent =
        "수호자의 장치에 장착할 유물을 선택하세요.";

    const grid =
        document.createElement("div");

    grid.className = "relic-grid";

    for (const relic of Object.values(relics)) {
        const acquired = hasRelic(relic.id);

        const active =
            environment[relic.dimension] ===
            relic.value;

        const button =
            document.createElement("button");

        button.type = "button";

        button.className = "relic-card";

        if (!acquired) {
            button.classList.add("locked");

            button.disabled = true;
        }

        if (acquired && active) {
            button.classList.add("active");
        }

        const visual =
            document.createElement("div");

        visual.className = "relic-visual";

        if (acquired) {
            const image =
                document.createElement("img");

            image.src = relic.image;

            image.alt = relic.name;

            image.draggable = false;

            visual.appendChild(image);

        } else {
            const lock =
                document.createElement("span");

            lock.className = "relic-lock";

            lock.textContent = "?";

            visual.appendChild(lock);
        }

        const name =
            document.createElement("span");

        name.className = "relic-name";

        name.textContent = acquired
            ? relic.name
            : "미발견 유물";

        const state =
            document.createElement("span");

        state.className = "relic-state";

        state.textContent = !acquired
            ? "잠겨 있음"
            : active
                ? "현재 환경"
                : "장착 가능";

        button.append(
            visual,
            name,
            state
        );

        if (acquired) {
            button.title = relic.description;

            button.addEventListener(
                "click",
                () => onActivate(relic.id)
            );
        }

        grid.appendChild(button);
    }

    window.append(
        header,
        status,
        description,
        grid
    );

    relicPanel.appendChild(window);

    relicPanel.hidden = false;
}