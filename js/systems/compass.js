export function solveCompass(s, bow, light) {
    if (
        s.currentScene !== "boat_07" ||
        !s.flags.pierOpened ||
        !s.discoveredClues.includes("boat_log") ||
        s.flags.compassSolved ||
        s.solvedPuzzles.includes("boat_compass") ||
        bow !== 7 ||
        light !== 5
    ) {
        return false;
    }

    s.flags.compassSolved = true;

    s.solvedPuzzles.push("boat_compass");

    if (!s.inventory.includes("star_plate")) {
        s.inventory.push("star_plate");
    }

    return true;
}
