import {
    getTransitionProfile,
    prefersReducedMotion,
    animateOpacity,
    preloadImage,
    preloadImages
} from "../systems/transitions.js";

import { scenes } from "../data/scenes.js";

import { gameState } from "../core/state.js";
import { items } from "../data/items.js";

import {
    isHotspotVisible
} from "../systems/conditions.js";

const sceneElement =
    document.getElementById("scene");

const locationName =
    document.getElementById("location-name");

const placeholder =
    document.getElementById("scene-placeholder");

const hotspotsElement =
    document.getElementById("hotspots");

const inspectionView =
    document.getElementById("inspection-view");

const inspectionBackground =
    document.getElementById("inspection-background");

const inspectionTitle =
    document.getElementById("inspection-title");

const inspectionHotspots =
    document.getElementById("inspection-hotspots");

const transitionOverlay =
    document.getElementById("transition-overlay");

const directions = {
    left: "←",
    right: "→",
    forward: "↑",
    back: "↓"
};

let debugMode = false;

export function setDebugMode(enabled) {
    debugMode = Boolean(enabled);

    for (const button of sceneElement.querySelectorAll(".hotspot")) {
        if (debugMode) {
            button.title = button.getAttribute("aria-label") ?? "";
        } else {
            button.removeAttribute("title");
        }
    }

    sceneElement.classList.toggle(
        "debug-mode",
        debugMode
    );
}

export function toggleDebugMode() {
    setDebugMode(!debugMode);

    return debugMode;
}

export function resolveBackground(data) {
    if (
        data.id === "forest_02" ||
        data.id === "gate_detail"
    ) {
        if (
            gameState.flags.forestGateOpened &&
            data.backgroundOpened
        ) {
            return data.backgroundOpened;
        }
    }

    if (data.id === "wreck_detail") {
        if (
            gameState.flags.wreckOpened &&
            data.backgroundOpened
        ) {
            return data.backgroundOpened;
        }
    }

    if (data.id === "stairs_detail") {
        if (
            gameState.environment.tide === "low" &&
            data.backgroundLow
        ) {
            return data.backgroundLow;
        }
    }

    if (
        gameState.environment.timeOfDay === "night" &&
        data.backgroundNight
    ) {
        return data.backgroundNight;
    }

    return data.background;
}

const displayedBackgrounds = new WeakMap();
const backgroundVersions = new WeakMap();
const backgroundAnimations = new WeakMap();

let pendingBackground = Promise.resolve();

function cinematicBackground(element,url) {
    const previous = displayedBackgrounds.get(element);

    if (previous===url) return;

    displayedBackgrounds.set(element,url);

    const version =
        (backgroundVersions.get(element) ?? 0)+1;

    backgroundVersions.set(element,version);

    backgroundAnimations.get(element)?.cancel();

    const value = url ? `url("${url}")` : "";

    const covered =
        transitionOverlay.classList.contains("active") ||
        document.documentElement.classList.contains(
            "cinematic-transitioning"
        );

    if (!previous || !url || covered) {
        element.style.backgroundImage = value;

        pendingBackground = preloadImage(url);

        return;
    }

    pendingBackground = preloadImage(url).then(()=>{
        if (
            backgroundVersions.get(element)!==version
        ) return;

        element.style.backgroundImage = value;

        if (
            prefersReducedMotion() ||
            typeof element.animate!=="function"
        ) return;

        const animation = element.animate(
            [
                {opacity:.45},
                {opacity:1}
            ],
            {
                duration:600,
                easing:"ease-out"
            }
        );

        backgroundAnimations.set(
            element,animation
        );
    });
}

export async function waitForBackground() {
    await pendingBackground;
}

function preloadNeighbors(scene) {
    const urls = [];

    for (const hotspot of scene.hotspots ?? []) {
        if (
            hotspot.type!=="move" ||
            !isHotspotVisible(hotspot)
        ) continue;

        const target = scenes[hotspot.target];

        if (target) {
            urls.push(resolveBackground(target));
        }
    }

    void preloadImages(urls);
}

function createItemImage(itemId) {
    const item = items[itemId];

    if (!item || !item.image) {
        return null;
    }

    const image = document.createElement("img");

    image.src = item.image;
    image.alt = item.name;

    image.className = "scene-item-image";

    image.draggable = false;

    image.addEventListener("error", () => {
        image.remove();
    });

    return image;
}

function renderHotspots(
    container,
    hotspots,
    onInteraction
) {
    container.replaceChildren();

    for (const hotspot of hotspots) {
        if (!isHotspotVisible(hotspot)) {
            continue;
        }

        if (
            hotspot.type === "collect" &&
            gameState.flags[
                `collected_${hotspot.id}`
            ]
        ) {
            continue;
        }

        const button =
            document.createElement("button");

        button.type = "button";

        button.className =
            `hotspot hotspot-${hotspot.type}`;

        button.dataset.hotspotId = hotspot.id;

        button.style.left =
            `${hotspot.x}%`;

        button.style.top =
            `${hotspot.y}%`;

        button.style.width =
            `${hotspot.width}%`;

        button.style.height =
            `${hotspot.height}%`;

        button.setAttribute(
            "aria-label",
            hotspot.label
        );

        if (debugMode) {
            button.title = hotspot.label;
        }

        const symbol =
            document.createElement("span");

        symbol.className = "hotspot-symbol";

        if (hotspot.type === "move") {
            symbol.textContent =
                directions[hotspot.direction] ?? "→";

        } else if (hotspot.type === "zoom") {
            symbol.textContent = "+";

        } else if (hotspot.type === "collect") {
            symbol.textContent = "◆";

            const image =
                createItemImage(hotspot.item);

            if (image) {
                button.appendChild(image);

                button.classList.add(
                    "has-item-image"
                );
            }

        } else if (hotspot.type === "puzzle") {
            symbol.textContent = "◇";

        } else {
            symbol.textContent = "◎";
        }

        const label =
            document.createElement("span");

        label.className = "hotspot-label";

        label.textContent = hotspot.label;

        button.append(symbol, label);

        button.addEventListener("click", () => {
            onInteraction(hotspot);
        });

        container.appendChild(button);
    }
}

export function renderScene(
    scene,
    onInteraction
) {
    locationName.textContent = scene.name;
    preloadNeighbors(scene);

    sceneElement.dataset.environment =
        scene.placeholder;

    sceneElement.dataset.gateOpened =
        String(
            gameState.flags.forestGateOpened === true
        );

    const background =
        resolveBackground(scene);

    if (background) {
        cinematicBackground(sceneElement,background);

        placeholder.hidden = true;

    } else {
        cinematicBackground(sceneElement,null);

        placeholder.hidden = false;

        placeholder.textContent = scene.name;
    }

    renderHotspots(
        hotspotsElement,
        scene.hotspots,
        onInteraction
    );
}

export function renderInspection(
    inspection,
    onInteraction
) {
    inspectionView.hidden = false;

    inspectionTitle.textContent =
        inspection.name;

    inspectionBackground.dataset.environment =
        inspection.placeholder;

    inspectionBackground.dataset.wreckOpened =
        String(
            gameState.flags.wreckOpened === true
        );

    inspectionBackground.dataset.gateOpened =
        String(
            gameState.flags.forestGateOpened === true
        );

    const background =
        resolveBackground(inspection);

    cinematicBackground(inspectionBackground,background);

    renderHotspots(
        inspectionHotspots,
        inspection.hotspots,
        onInteraction
    );
}

export function hideInspection() {
    inspectionView.hidden = true;

    inspectionHotspots.replaceChildren();
}

export async function fadeOut(type="move") {
    const profile = getTransitionProfile(
        type,prefersReducedMotion()
    );

    transitionOverlay.classList.add("active");

    document.documentElement.classList.add(
        "cinematic-transitioning"
    );

    await animateOpacity(
        transitionOverlay,0,1,profile.out
    );
}

export async function fadeIn(type="move") {
    const profile = getTransitionProfile(
        type,prefersReducedMotion()
    );

    try {
        await waitForBackground();

        await animateOpacity(
            transitionOverlay,1,0,profile.in
        );

    } finally {
        transitionOverlay.classList.remove("active");

        transitionOverlay.style.opacity = "0";

        document.documentElement.classList.remove(
            "cinematic-transitioning"
        );
    }
}

setDebugMode(false);