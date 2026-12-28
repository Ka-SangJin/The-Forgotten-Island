export function unlockPier(state) {
    if (
        state.currentScene !== "beach_03" ||
        state.flags.pierOpened ||
        state.selectedItem !== "pier_key" ||
        !state.inventory.includes("pier_key")
    ) {
        return false;
    }

    state.flags.pierOpened = true;

    state.selectedItem = null;

    return true;
}
