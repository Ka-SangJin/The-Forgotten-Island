
export const memorySockets={
    left:"brass_heron",
    right:"crystal_pearl"
};

export function canOpenMemory(s){
    return (
        s.currentScene==="temple_01" &&
        s.discoveredClues.includes("boat_memory") &&
        s.inventory.includes("brass_heron") &&
        s.inventory.includes("crystal_pearl") &&
        !s.flags.guardianMemoryOpened
    );
}

export function checkSockets(left,right){
    return (
        left===memorySockets.left &&
        right===memorySockets.right
    );
}

export function solveGuardianMemory(s,left,right){
    if(!canOpenMemory(s)){
        return false;
    }

    if(!checkSockets(left,right)){
        return false;
    }

    s.flags.guardianMemoryOpened=true;

    if(!s.solvedPuzzles.includes("guardian_memory")){
        s.solvedPuzzles.push("guardian_memory");
    }

    s.selectedItem=null;

    return true;
}
