
export function unlockKeeperCabinet(s){
    if(s.currentScene!=="keeper_room"){
        return false;
    }

    if(!s.flags.memoryHallAwakened){
        return false;
    }

    if(s.flags.keeperCabinetOpened){
        return false;
    }

    if(!s.inventory.includes("keeper_key")){
        return false;
    }

    if(s.selectedItem!=="keeper_key"){
        return false;
    }

    if(s.inventory.includes("name_tablet")){
        return false;
    }

    s.flags.keeperCabinetOpened=true;

    s.inventory.push("name_tablet");

    s.selectedItem="name_tablet";

    if(!s.solvedPuzzles.includes("keeper_cabinet")){
        s.solvedPuzzles.push("keeper_cabinet");
    }

    return true;
}

export function handleKeeperCabinet(engine,s){
    if(s.flags.keeperCabinetOpened){
        return engine.showMessage(
            "빈 서랍 안쪽에 작은 글씨가 남아 있다. ‘이름을 돌려주면 종이 다시 울릴 것이다.’",
            8000
        );
    }

    if(!s.inventory.includes("keeper_key")){
        return engine.showMessage(
            "자물쇠에 청록색 보석 모양의 홈이 있다. 책상 주변을 자세히 살펴보자.",
            6500
        );
    }

    if(s.selectedItem!=="keeper_key"){
        return engine.showMessage(
            "나무장의 자물쇠와 수호자의 열쇠에 같은 문양이 새겨져 있다.",
            6500
        );
    }

    if(unlockKeeperCabinet(s)){
        engine.render();

        return engine.showMessage(
            "오랫동안 잠겨 있던 서랍이 열렸다. 안에서 ‘이름을 잃은 석판’을 발견했다.",
            8000
        );
    }

    return engine.showMessage(
        "아직 서랍을 열 수 없다."
    );
}
