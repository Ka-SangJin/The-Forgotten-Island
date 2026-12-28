export function revealSeventh(state) {
    if (
        state.currentScene !== "garden_02" ||
        state.environment.tide !== "low" ||
        state.flags.seventhFound ||
        state.selectedItem !== "star_print" ||
        !state.inventory.includes("star_print")
    ) {
        return false;
    }

    state.flags.seventhFound = true;

    state.selectedItem = null;

    if (
        !state.solvedPuzzles.includes(
            "seventh_shadow"
        )
    ) {
        state.solvedPuzzles.push(
            "seventh_shadow"
        );
    }

    return true;
}
