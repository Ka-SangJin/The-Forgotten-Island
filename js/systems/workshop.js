export function measure(a, b) {
    if (
        ![a, b].every(n =>
            Number.isInteger(n) &&
            n >= 1 &&
            n <= 4
        )
    ) {
        return null;
    }

    return 2 * a + 3 * b;
}

export function solve(s, a, b) {
    if (
        s.currentScene !== "village_workshop" ||
        s.flags.heronAligned ||
        !s.inventory.includes("brass_heron") ||
        s.selectedItem !== "brass_heron" ||
        measure(a, b) !== 13
    ) {
        return false;
    }

    if (!s.inventory.includes("pier_key")) {
        s.inventory.push("pier_key");
    }

    if (!s.solvedPuzzles.includes("heron_scale")) {
        s.solvedPuzzles.push("heron_scale");
    }

    s.flags.heronAligned = true;

    s.selectedItem = null;

    return true;
}
