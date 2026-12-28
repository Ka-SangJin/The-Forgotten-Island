
import { gameState } from "../core/state.js";
import { items } from "../data/items.js";

export function getItem(itemId) {
    return items[itemId] ?? null;
}

export function getInventory() {
    return gameState.inventory;
}

export function hasItem(itemId) {
    return gameState.inventory.includes(itemId);
}

export function addItem(itemId) {
    const item = getItem(itemId);

    if (!item) {
        console.error("Item not found:", itemId);
        return false;
    }

    if (hasItem(itemId)) {
        return false;
    }

    gameState.inventory.push(itemId);

    console.log("Item acquired:", itemId);

    return true;
}

export function removeItem(itemId) {
    const index =
        gameState.inventory.indexOf(itemId);

    if (index === -1) {
        return false;
    }

    gameState.inventory.splice(index, 1);

    if (gameState.selectedItem === itemId) {
        gameState.selectedItem = null;
    }

    console.log("Item removed:", itemId);

    return true;
}

export function selectItem(itemId) {
    if (!hasItem(itemId)) {
        return false;
    }

    gameState.selectedItem = itemId;

    return true;
}

export function deselectItem() {
    gameState.selectedItem = null;
}

export function toggleItemSelection(itemId) {
    if (gameState.selectedItem === itemId) {
        deselectItem();
        return false;
    }

    return selectItem(itemId);
}

export function getSelectedItem() {
    if (!gameState.selectedItem) {
        return null;
    }

    return getItem(gameState.selectedItem);
}
