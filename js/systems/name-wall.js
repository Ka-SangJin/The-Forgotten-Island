
import {hiddenMarks} from "../data/name-wall.js";

export function placeTablet(s){
    if(
        s.currentScene!=="name_wall" ||
        !s.flags.memoryHallAwakened ||
        s.flags.nameTabletPlaced ||
        !s.inventory.includes("name_tablet") ||
        s.selectedItem!=="name_tablet"
    ){
        return false;
    }

    s.flags.nameTabletPlaced=true;

    s.selectedItem=null;

    return true;
}

export function canIlluminate(s){
    return (
        s.currentScene==="name_wall" &&
        s.flags.nameTabletPlaced===true &&
        s.inventory.includes("memory_lantern") &&
        s.selectedItem==="memory_lantern" &&
        !s.flags.nameWallSolved
    );
}

export function detectMark(x,y){
    if(
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        x<0 || x>100 ||
        y<0 || y>100
    ){
        return null;
    }

    for(const mark of hiddenMarks){
        const dx=(x-mark.x)*16/9;
        const dy=y-mark.y;

        if(Math.hypot(dx,dy)<=9){
            return mark;
        }
    }

    return null;
}

export function solveNameWall(s,found){
    if(!canIlluminate(s)){
        return false;
    }

    if(!Array.isArray(found)){
        return false;
    }

    const unique=new Set(found);

    if(
        unique.size!==hiddenMarks.length ||
        !hiddenMarks.every(
            m=>unique.has(m.id)
        )
    ){
        return false;
    }

    s.flags.nameWallSolved=true;

    s.flags.bellPassageUnlocked=true;

    if(!s.solvedPuzzles.includes("hidden_names")){
        s.solvedPuzzles.push("hidden_names");
    }

    if(!s.discoveredClues.includes("erased_name")){
        s.discoveredClues.push("erased_name");
    }

    s.selectedItem=null;

    return true;
}
