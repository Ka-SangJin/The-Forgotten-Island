import {
    getEnvironment,
    getAcquiredRelics
} from "../systems/environment.js";

let environmentHud = null;

function initializeEnvironmentHud() {
    if (environmentHud) {
        return;
    }

    environmentHud =
        document.createElement("div");

    environmentHud.id =
        "environment-hud";

    environmentHud.setAttribute(
        "aria-label",
        "현재 섬의 환경"
    );

    document.getElementById("scene")
        .appendChild(environmentHud);
}

function createIndicator(
    icon,
    label,
    className
) {
    const indicator =
        document.createElement("div");

    indicator.className =
        `environment-indicator ${className}`;

    const iconElement =
        document.createElement("span");

    iconElement.className =
        "environment-icon";

    iconElement.textContent = icon;

    const labelElement =
        document.createElement("span");

    labelElement.className =
        "environment-label";

    labelElement.textContent = label;

    indicator.append(
        iconElement,
        labelElement
    );

    return indicator;
}

export function renderEnvironmentHud() {
    initializeEnvironmentHud();

    const environment =
        getEnvironment();

    const relicCount =
        getAcquiredRelics().length;

    const isNight =
        environment.timeOfDay === "night";

    const isLow =
        environment.tide === "low";

    environmentHud.replaceChildren();

    environmentHud.append(
        createIndicator(
            isNight ? "☾" : "☀",
            isNight ? "밤" : "낮",
            isNight ? "night" : "day"
        ),

        createIndicator(
            isLow ? "↓" : "↑",
            isLow ? "썰물" : "밀물",
            isLow ? "low-tide" : "high-tide"
        ),

        createIndicator(
            "◆",
            `유물 ${relicCount}/4`,
            "relic-count"
        )
    );
}