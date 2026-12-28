
export const initialGears=[1,2,3];

export function validGears(gears){
    return (
        Array.isArray(gears) &&
        gears.length===3 &&
        [0,1,2].every(
            i=>Number.isInteger(gears[i]) &&
               gears[i]>=0 &&
               gears[i]<4
        )
    );
}

export function rotateGear(gears,index){
    if(
        !validGears(gears) ||
        !Number.isInteger(index) ||
        index<0 ||
        index>2
    ){
        return null;
    }

    const next=[...gears];

    for(let i=0;i<3;i++){
        if(Math.abs(index-i)<=1){
            next[i]=(next[i]+1)%4;
        }
    }

    return next;
}

export function gearsAligned(gears){
    return (
        validGears(gears) &&
        gears.every(v=>v===0)
    );
}

export function drainBellRoom(s,gears){
    if(
        s.currentScene!=="bell_room" ||
        !s.flags.bellPassageUnlocked ||
        s.flags.bellDrained ||
        !gearsAligned(gears)
    ){
        return false;
    }

    s.flags.bellDrained=true;

    if(!s.solvedPuzzles.includes("bell_gate")){
        s.solvedPuzzles.push("bell_gate");
    }

    return true;
}

export function collectClapper(s){
    if(
        s.currentScene!=="bell_room" ||
        !s.flags.bellDrained ||
        s.flags.clapperCollected ||
        s.flags.clapperInstalled ||
        s.inventory.includes("bell_clapper")
    ){
        return false;
    }

    s.inventory.push("bell_clapper");

    s.flags.clapperCollected=true;

    s.selectedItem="bell_clapper";

    return true;
}

export function installClapper(s){
    if(
        s.currentScene!=="bell_room" ||
        !s.flags.bellDrained ||
        !s.flags.clapperCollected ||
        s.flags.clapperInstalled ||
        s.selectedItem!=="bell_clapper" ||
        !s.inventory.includes("bell_clapper")
    ){
        return false;
    }

    const index=s.inventory.indexOf("bell_clapper");

    s.inventory.splice(index,1);

    s.selectedItem=null;

    s.flags.clapperInstalled=true;

    return true;
}

export function ringBell(s){
    if(
        s.currentScene!=="bell_room" ||
        !s.flags.bellDrained ||
        !s.flags.clapperInstalled ||
        s.flags.bellRung
    ){
        return false;
    }

    s.flags.bellRung=true;

    if(!s.solvedPuzzles.includes("restore_bell")){
        s.solvedPuzzles.push("restore_bell");
    }

    if(!s.discoveredClues.includes("bell_memory")){
        s.discoveredClues.push("bell_memory");
    }

    return true;
}
