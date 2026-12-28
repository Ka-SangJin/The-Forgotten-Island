
export const endingRequirements=[
    {
        id:"garden_memory",
        hint:"달빛이 비치는 정원에 남겨진 기억"
    },
    {
        id:"boat_memory",
        hint:"선착장에 남겨진 마지막 배의 기억"
    },
    {
        id:"keeper_promise",
        hint:"수호자의 지하 회랑에 남겨진 약속"
    },
    {
        id:"erased_name",
        hint:"등불의 빛으로 되찾아야 할 이름"
    },
    {
        id:"bell_memory",
        hint:"오랫동안 울리지 못했던 종의 기억"
    },
    {
        id:"sunken_departure_record",
        hint:"가라앉은 신전에 남겨진 출항 기록"
    },
    {
        id:"sunken_core_record",
        hint:"섬의 중심부에 남겨진 마지막 기록"
    }
];

export const endings=[
    {
        id:"return",

        choice:"등대의 불빛을 따라간다",

        title:"돌아온 해변",

        text:[
            "등대가 마지막으로 바다를 비췄다.",
            "",
            "빛이 닿은 곳에 작은 배가 떠 있었다.",
            "",
            "얼마나 오랫동안 바다를 건넜는지 기억나지 않는다.",
            "정신을 차렸을 때 나는 익숙한 해변에 서 있었다.",
            "",
            "가방을 열어 보았다.",
            "",
            "섬에서 주웠던 물건들은 모두 사라져 있었다.",
            "",
            "단 하나.",
            "",
            "작은 황동 새만이 남아 있었다.",
            "",
            "나는 지도를 펼쳤다.",
            "섬이 있던 자리에는 아직 마르지 않은 물방울 하나가 남아 있었다."
        ].join("\n")
    },

    {
        id:"stay",

        choice:"수호자의 곁에 남는다",

        title:"두 번째 등불",

        text:[
            "나는 섬을 떠나지 않기로 했다.",
            "",
            "신전의 돌길을 다시 걸어 수호자의 앞에 섰다.",
            "",
            "처음 이곳에 왔을 때와 똑같이",
            "그곳은 이상할 만큼 따뜻했다.",
            "",
            "해가 저물자 마을의 창문 하나에 불이 들어왔다.",
            "",
            "그날부터 나는 매일 등불을 밝혔다.",
            "",
            "바다에서 길을 잃은 누군가가",
            "이 섬을 찾을 수 있도록.",
            "",
            "아주 오랜 시간이 흘렀다.",
            "",
            "어느 날 해변에 작은 배 한 척이 떠밀려 왔다.",
            "",
            "나는 등불을 들고 천천히 걸어 내려갔다."
        ].join("\n")
    },

    {
        id:"release",

        choice:"돌에 새겨진 이름들을 읽는다",

        title:"잊히지 않는 섬",

        text:[
            "나는 첫 번째 이름을 읽었다.",
            "",
            "멀리서 종소리가 울렸다.",
            "",
            "두 번째 이름을 읽었을 때",
            "오래전 사라진 마을의 웃음소리가 들려왔다.",
            "",
            "나는 계속해서 이름을 읽었다.",
            "",
            "물지기와 장인.",
            "등대지기와 뱃사공.",
            "그리고 나를 기억해 주었던 사람들.",
            "",
            "마지막 두 줄 앞에서 발걸음이 멈췄다.",
            "",
            "하나는 내 이름이었다.",
            "",
            "다른 하나는 내가 평생 잊고 있었던 이름이었다.",
            "",
            "그제야 모든 것이 기억났다.",
            "",
            "마지막 배 위에서 나는 약속했었다.",
            "반드시 돌아와 모두의 이름을 기억하겠다고.",
            "",
            "나는 마지막 이름을 소리 내어 읽었다.",
            "",
            "신전에서 오래된 돌이 갈라지는 소리가 들렸다.",
            "수호자를 감싸고 있던 빛이 천천히 하늘로 흩어졌다.",
            "",
            "따뜻한 바람이 나를 스쳐 지나갔다.",
            "",
            "‘이제는 돌아가도 괜찮단다.’",
            "",
            "수평선 너머로 수십 척의 하얀 돛이 떠올랐다.",
            "",
            "나는 한참 동안 그 모습을 바라보았다.",
            "",
            "다음 날 아침.",
            "",
            "세상의 모든 지도에 작은 섬 하나가 나타났다.",
            "",
            "그리고 이번에는",
            "아무도 그 섬의 이름을 잊지 않았다."
        ].join("\n")
    }
];

export function getEndingProgress(clues=[]){
    const found=new Set(clues??[]);

    const missing=endingRequirements.filter(
        entry=>!found.has(entry.id)
    );

    return {
        total:endingRequirements.length,

        count:
            endingRequirements.length-missing.length,

        missing,

        ready:missing.length===0
    };
}

export function availableEndings(clues=[]){
    const progress=getEndingProgress(clues);

    return endings.filter(
        ending=>
            ending.id!=="release" ||
            progress.ready
    );
}
