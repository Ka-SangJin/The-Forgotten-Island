
const solution={
    child:"heron",
    sailor:"compass",
    keeper:"lantern"
};

export function checkMemoryLinks(links){
    if(
        !links ||
        typeof links!=="object" ||
        Array.isArray(links)
    ){
        return false;
    }

    if(Object.keys(links).length!==3){
        return false;
    }

    return Object.entries(solution).every(
        ([person,item])=>
            Object.hasOwn(links,person) &&
            links[person]===item
    );
}

export function solveMemoryHall(s,links){
    if(
        s.currentScene!=="memory_hall" ||
        !s.flags.guardianMemoryOpened ||
        s.flags.memoryHallAwakened ||
        !checkMemoryLinks(links)
    ){
        return false;
    }

    s.flags.memoryHallAwakened=true;

    if(!s.solvedPuzzles.includes("memory_links")){
        s.solvedPuzzles.push("memory_links");
    }

    return true;
}
