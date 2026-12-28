
export const INITIAL = 85;

export const TARGET = 63;

export function toggleLight(mask,index) {
    if (
        !Number.isInteger(mask) ||
        mask<0 ||
        mask>127 ||
        !Number.isInteger(index) ||
        index<0 ||
        index>6
    ) {
        return null;
    }

    const left = (index+6)%7;
    const right = (index+1)%7;

    return mask ^ (
        (1<<left) |
        (1<<index) |
        (1<<right)
    );
}

export function solveLanterns(s,mask) {
    if (
        s.currentScene!=="boat_07" ||
        s.flags.lanternsSolved ||
        !s.inventory.includes("crystal_pearl") ||
        s.selectedItem!=="crystal_pearl" ||
        mask!==TARGET
    ) {
        return false;
    }

    s.flags.lanternsSolved = true;

    if (!s.solvedPuzzles.includes("seven_lights")) {
        s.solvedPuzzles.push("seven_lights");
    }

    if (!s.discoveredClues.includes("boat_memory")) {
        s.discoveredClues.push("boat_memory");
    }

    s.selectedItem = null;

    return true;
}
