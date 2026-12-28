export const rings = [
    {
        r: 47,

        stars: [0, 2, 5],

        targets: [0, 3, 5]
    },

    {
        r: 88,

        stars: [0, 1, 3, 6],

        targets: [0, 3, 5, 6]
    }
];

export function hits(index, position) {
    if (
        !Number.isInteger(position) ||
        position < 0 ||
        position > 7
    ) {
        return 0;
    }

    const ring = rings[index];

    if (!ring) {
        return 0;
    }

    return ring.stars.filter(
        star =>
            ring.targets.includes(
                (star + position) % 8
            )
    ).length;
}

export function solveStars(state, a, b) {
    if (
        state.currentScene !== "lighthouse_03" ||
        state.environment.timeOfDay !== "night" ||
        !state.flags.lighthouseActivated ||
        state.flags.starsAligned ||
        state.selectedItem !== "star_plate" ||
        !state.inventory.includes("star_plate") ||
        hits(0, a) + hits(1, b) !== 7
    ) {
        return false;
    }

    state.flags.starsAligned = true;

    if (
        !state.solvedPuzzles.includes(
            "star_projector"
        )
    ) {
        state.solvedPuzzles.push(
            "star_projector"
        );
    }

    state.selectedItem = null;

    return true;
}
