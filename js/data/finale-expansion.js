export const endingImages = Object.freeze({
    return:"./assets/endings/ending_return.webp",
    stay:"./assets/endings/ending_stay.webp",
    release:"./assets/endings/ending_release.webp"
});

export const endingLabels = Object.freeze({
    return:"ENDING I",
    stay:"ENDING II",
    release:"TRUE ENDING"
});

export const expansionEpilogues = Object.freeze({
    return:[
        "나는 다시 한번 섬을 떠올렸다.",
        "구름 위의 제단과 별빛이 내리던 성소.",
        "마지막 해안에서 보았던 붉은 하늘.",
        "",
        "그 모든 기억은 아직 내 안에 남아 있었다."
    ].join("\n"),

    stay:[
        "가끔 나는 별빛 성소를 찾아갔다.",
        "",
        "그곳에서 바라본 별들은 예전보다 밝았다.",
        "나는 잊혀진 집의 창문을 열고 오래된 정원에 물을 주었다.",
        "",
        "섬에는 다시 작은 일상이 시작되었다."
    ].join("\n"),

    release:[
        "별빛 성소에 남아 있던 빛도 천천히 사라졌다.",
        "",
        "오래된 시계는 다시 움직였고,",
        "비의 정원에는 새로운 꽃이 피어났다.",
        "",
        "섬은 더 이상 과거에 갇혀 있지 않았다.",
        "",
        "우리가 간직한 기억과 함께",
        "새로운 시간이 흐르기 시작했다."
    ].join("\n")
});

export function hasCompletedExpansion(s) {
    return s?.flags?.expansionCompleted === true &&
        s?.flags?.lastShoreCompleted === true &&
        s?.flags?.starlightActivated === true;
}

export function getEndingPresentation(ending,s) {
    if (!ending || !Object.hasOwn(endingImages,ending.id)) {
        return null;
    }

    const expanded = hasCompletedExpansion(s);

    return {
        ...ending,
        image:endingImages[ending.id],
        label:endingLabels[ending.id],
        expanded,
        epilogue:expanded
            ? expansionEpilogues[ending.id]
            : ""
    };
}

export function recordEnding(s,id) {
    if (
        !s?.flags ||
        !Object.hasOwn(endingImages,id)
    ) return false;

    const history = Array.isArray(s.flags.completedEndings)
        ? s.flags.completedEndings.filter(
            value => Object.hasOwn(endingImages,value)
        )
        : [];

    s.flags.completedEndings = [
        ...new Set([...history,id])
    ];

    s.flags.lastCompletedEnding = id;

    if (id === "release") {
        s.flags.trueEndingCompleted = true;
    }

    return true;
}

export function getEndingCollection(s) {
    const history = Array.isArray(s?.flags?.completedEndings)
        ? s.flags.completedEndings
        : [];

    return Object.keys(endingImages).map(id => ({
        id,
        label:endingLabels[id],
        unlocked:history.includes(id),
        image:endingImages[id]
    }));
}

export function registerFinaleExpansion(scenes) {
    const shore = scenes.last_shore;
    const core = scenes.sunken_core;

    if (!shore || !core) {
        throw Error("Finale scene missing");
    }

    const path = shore.hotspots.find(
        h => h.id === "last_shore_final_path"
    );

    if (!path) {
        throw Error("Last shore path missing");
    }

    Object.assign(path,{
        type:"move",
        target:"sunken_core",
        label:"섬의 중심부로",
        direction:"forward"
    });

    path.conditions = {
        ...path.conditions,
        flags:{
            ...path.conditions?.flags,
            lastShoreCompleted:true
        }
    };

    delete path.message;

    if (!core.hotspots.some(
        h => h.id === "return_to_last_shore"
    )) {
        core.hotspots.push({
            id:"return_to_last_shore",
            type:"move",
            target:"last_shore",
            label:"마지막 해안으로 돌아가기",
            direction:"right",
            x:80,y:8,width:18,height:28,
            conditions:{
                flags:{lastShoreCompleted:true}
            }
        });
    }
}