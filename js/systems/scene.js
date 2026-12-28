
import { scenes } from "../data/scenes.js";
import { gameState } from "../core/state.js";

export function getCurrentScene() {
    return scenes[gameState.currentScene];
}

export function getScene(sceneId) {
    return scenes[sceneId] ?? null;
}

export function moveToScene(sceneId) {
    const scene = getScene(sceneId);

    if (!scene) {
        console.error("Scene not found:", sceneId);
        return false;
    }

    gameState.currentScene = sceneId;

    if (!gameState.visitedScenes.includes(sceneId)) {
        gameState.visitedScenes.push(sceneId);
    }

    if (!gameState.unlockedRegions.includes(scene.region)) {
        gameState.unlockedRegions.push(scene.region);
    }

    console.log("Moved to:", sceneId);

    return true;
}
