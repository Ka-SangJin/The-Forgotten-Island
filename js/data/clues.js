export const clues = {
    village_diary: {
        id: "village_diary",
        title: "누군가의 일기",
        region: "village",
        location: "버려진 주택",
        category: "record",

        content: [
            "10월 12일",
            "오늘도 등대의 불빛이 바다를 비추었다.",
            "아이들은 광장에서 뛰어놀았고, 모든 것이 평소와 같았다.",
            "",
            "10월 16일",
            "어젯밤에는 종소리가 세 번 울렸다.",
            "아무도 종을 울리지 않았다고 한다.",
            "",
            "10월 17일",
            "오늘 밤에는 모두 집에 머물기로 했다."
        ].join("\n")
    },

    archive_last_record: {
        id: "archive_last_record",
        title: "마지막 마을 기록",
        region: "village",
        location: "기록 보관소",
        category: "record",

        content: [
            "10월 17일",
            "",
            "수호자의 장치는 정상적으로 작동하고 있다.",
            "등대의 관리인은 예정된 시간에 신호를 보낼 것이다.",
            "",
            "만약 문제가 발생한다면",
            "달빛 아래에서 광장의 문양을 확인하라.",
            "",
            "이후의 기록은 남아 있지 않다."
        ].join("\n")
    },

    archive_guardian_record: {
        id: "archive_guardian_record",
        title: "수호자에 관한 기록",
        region: "village",
        location: "기록 보관소",
        category: "mechanism",

        content: [
            "수호자는 생명체가 아니다.",
            "",
            "그것은 섬의 균형을 유지하기 위해 만들어진 장치다.",
            "",
            "태양과 달은 하늘을 다스리고,",
            "두 개의 파도는 바다를 다스린다.",
            "",
            "어느 하나도 영원히 고정되어서는 안 된다."
        ].join("\n")
    },

    village_square_symbol: {
        id: "village_square_symbol",
        title: "달빛 아래의 문양",
        region: "village",
        location: "마을 광장",
        category: "symbol",

        content: [
            "달빛이 광장의 돌바닥을 비추자",
            "낮에는 보이지 않던 문양이 드러났다.",
            "",
            "초승달 → 태양 → 파도 → 초승달",
            "",
            "어딘가의 장치를 작동시키는 순서인 것 같다."
        ].join("\n")
    }
};

clues.greenhouse_gardener_record = {
    id: "greenhouse_gardener_record",
    title: "온실 정원사의 기록",
    region: "forest",
    location: "잊혀진 온실",
    category: "mechanism",

    content: [
        "마지막 씨앗은 아직 살아 있다.",
        "",
        "왼쪽 물길에는 한 눈금,",
        "가운데 물길에는 세 눈금,",
        "오른쪽 물길에는 두 눈금.",
        "",
        "밸브 하나가 여러 물길에 영향을 준다.",
        "가장 오른쪽부터 물의 흐름을 맞추어라.",
        "",
        "언젠가 이 꽃이 다시 피어난다면",
        "그 씨앗을 오래된 나무에 돌려주기를."
    ].join("\n")
};
clues.observatory_record = {
    id: "observatory_record",
    title: "마지막 관측자의 기록",
    region: "forest",
    location: "계곡 전망대",
    category: "mechanism",
    content: [
        "태양이 산 너머로 사라질 때 장치는 깨어난다.",
        "",
        "가장 바깥에는 밤을 밝히는 달을,",
        "그 안에는 길을 알려 주는 별을,",
        "가장 깊은 곳에는 달이 움직이는 바다를.",
        "",
        "세 고리가 이어지면",
        "바람의 탑이 다시 길을 알려 줄 것이다."
    ].join("\n")
};

clues.wind_keeper_record = {
    id: "wind_keeper_record",
    title: "바람지기의 기록",
    region: "forest",
    location: "바람의 탑",
    category: "mechanism",
    content: [
        "네 종은 섬의 네 방향을 기억한다.",
        "",
        "첫 번째 종은 해가 떠오르는 곳을 향한다.",
        "두 번째 종은 한낮의 태양을 따라간다.",
        "세 번째 종은 해가 저무는 곳을 바라본다.",
        "마지막 종은 북극성이 있는 곳을 향한다.",
        "",
        "네 바람이 이어지면 잃어버린 시간이 돌아오리라."
    ].join("\n")
};

clues.ancient_tree_record = {
    id:"ancient_tree_record",
    title:"생명의 기록",
    region:"forest",
    location:"고대 나무",
    category:"mechanism",

    content:[
        "작은 씨앗은 모든 생명의 시작이다.",
        "",
        "먼저 땅속 깊이 뿌리를 내리고,",
        "다음으로 하늘을 향해 잎을 펼치며,",
        "마침내 꽃을 피워 세상에 기억을 남긴다.",
        "",
        "황금빛 씨앗으로 생명의 순서를 완성하라."
    ].join("\n")
};

clues.tree_inner_record = {
    id:"tree_inner_record",
    title:"섬의 생명에 관한 기록",
    region:"forest",
    location:"생명의 방",
    category:"history",

    content:[
        "섬의 모든 생명은 서로 이어져 있었다.",
        "바람은 씨앗을 옮기고,",
        "물은 뿌리를 적시며,",
        "별은 길을 잃은 이들을 인도했다.",
        "",
        "그러나 수로가 닫힌 뒤",
        "섬의 정원은 조금씩 빛을 잃어 갔다.",
        "",
        "오래된 수문을 다시 열어야 한다."
    ].join("\n")
};

clues.floodgate_record = {
    id:"floodgate_record",
    title:"수문 관리자의 기록",
    region:"forest",
    location:"잊혀진 수문",
    category:"mechanism",

    content:[
        "세 수로는 서로 연결되어 있다.",
        "",
        "첫 번째 조절기는 왼쪽과 오른쪽에,",
        "두 번째 조절기는 왼쪽과 가운데에,",
        "세 번째 조절기는 가운데와 오른쪽에 영향을 준다.",
        "",
        "수위는 다섯 단계로 순환한다.",
        "",
        "왼쪽 수로는 두 번째 눈금,",
        "가운데 수로는 네 번째 눈금,",
        "오른쪽 수로는 첫 번째 눈금에 맞춰라.",
        "",
        "균형이 이루어지면 정원에 다시 물이 흐를 것이다."
    ].join("\n")
};

clues.rain_garden_record = {
    id:"rain_garden_record",
    title:"정원사의 물길 기록",
    region:"forest",
    location:"비의 정원",
    category:"mechanism",

    content:[
        "비는 섬의 모든 생명을 깨운다.",
        "",
        "서쪽에서 내려온 물은 첫 수로에서 남쪽으로,",
        "두 번째 수로에서는 북쪽에서 동쪽으로,",
        "마지막 수로에서는 서쪽에서 북쪽으로 흐른다.",
        "",
        "세 물길이 이어지면 정원은 다시 살아날 것이다.",
        "",
        "정원 너머에는 달의 시간을 기록하는 방이 있다."
    ].join("\n")
};

clues.moon_clock_record = {
    id:"moon_clock_record",
    title:"시계지기의 기록",
    region:"forest",
    location:"달빛 시계의 방",
    category:"mechanism",

    content:[
        "달은 어둠 속에서 태어나고 사라진다.",
        "",
        "첫 번째 달은 막 빛을 되찾기 시작한 달.",
        "두 번째 달은 밤하늘을 가득 밝히는 달.",
        "마지막 달은 다시 어둠으로 돌아가기 직전의 달.",
        "",
        "세 모습을 기억하고 달빛 아래에서 시계를 움직여라.",
        "",
        "달의 인장은 별빛 성소로 가는 열쇠 중 하나다."
    ].join("\n")
};

clues.memory_bridge_record = {
    id:"memory_bridge_record",
    title:"기억의 다리에 새겨진 문장",
    region:"forest",
    location:"기억의 다리",
    category:"mechanism",
    content:[
        "가장 먼저 바다의 파도가 들려왔다.",
        "그 위로 달이 떠올랐다.",
        "별들이 어둠을 수놓았다.",
        "마지막으로 태양이 새로운 하루를 열었다.",
        "",
        "그 순서를 기억하는 자에게 길이 열릴 것이다."
    ].join("\n")
};

clues.archive_resident_record = {
    id:"archive_resident_record",
    title:"마지막 주민의 기록",
    region:"forest",
    location:"기억의 기록 보관소",
    category:"story",
    content:[
        "사람들은 하나둘 섬을 떠났다.",
        "",
        "우리는 수호자가 섬을 지키는 존재라고 믿었다.",
        "하지만 수호자는 섬의 기억을 지키고 있었던 것이다.",
        "",
        "마지막까지 남은 나는 태양의 인장을 집에 두기로 했다.",
        "언젠가 이곳에 도착할 누군가를 위해."
    ].join("\n")
};

clues.archive_sanctuary_record = {
    id:"archive_sanctuary_record",
    title:"세 인장과 별빛 성소",
    region:"forest",
    location:"기억의 기록 보관소",
    category:"story",
    content:[
        "태양의 인장은 새로운 시작을,",
        "달의 인장은 지나간 시간을,",
        "별의 인장은 잊혀지지 않는 기억을 상징한다.",
        "",
        "세 인장이 모이면 별빛 성소가 깨어난다.",
        "",
        "산 정상의 제단은 별이 잠든 장소를 가리킬 것이다."
    ].join("\n")
};

clues.forgotten_home_diary = {
    id:"forgotten_home_diary",
    title:"돌아오지 못한 주민의 일기",
    region:"forest",
    location:"잊혀진 집",
    category:"story",
    content:[
        "오늘도 바다를 바라보았다.",
        "",
        "작은 나무 배를 만들던 아이의 웃음소리가 그립다.",
        "이 집에 남겨진 물건들이 언젠가 누군가의 기억이 되기를 바란다.",
        "",
        "태양의 인장을 오래된 보관함에 넣었다.",
        "",
        "이 섬을 발견한 사람이 우리를 기억해 주었으면 좋겠다."
    ].join("\n")
};

clues.cloud_altar_record = {
    id:"cloud_altar_record",
    title:"구름 위에 남겨진 기록",
    region:"forest",
    location:"구름 제단",
    category:"mechanism",

    content:[
        "태양과 달은 서로 다른 시간을 지키지만,",
        "그 빛은 하나의 길을 비춘다.",
        "",
        "두 인장을 제단에 공명시켜라.",
        "태양이 떠 있는 동안 반사경을 움직여라.",
        "",
        "동쪽과 남쪽 사이에 물이 떨어지는 곳이 있다.",
        "그곳에 마지막 인장이 잠들어 있다."
    ].join("\n")
};

clues.waterfall_record = {
    id:"waterfall_record",
    title:"물의 여정",
    region:"forest",
    location:"폭포 은신처",
    category:"mechanism",

    content:[
        "물은 높은 산에서 시작되었다.",
        "폭포가 되어 바위 아래로 떨어졌다.",
        "오래된 나무의 뿌리를 적셨다.",
        "마지막으로 고요한 호수에 달을 비추었다.",
        "",
        "이 여정을 기억하는 자에게 별의 인장을 맡긴다.",
        "",
        "세 인장을 모아 별빛 성소로 향하라."
    ].join("\n")
};

clues.starlight_record = {
    id:"starlight_record",
    title:"별빛 성소의 마지막 봉인",
    region:"forest",
    location:"별빛 성소",
    category:"mechanism",

    content:[
        "태양과 달과 별의 인장을 한곳에 모아라.",
        "",
        "밤하늘이 성소를 비출 때 두 고리를 움직여라.",
        "",
        "바깥의 고리에는 어둠 속에서 길을 비추는 별을.",
        "안쪽의 고리에는 시간이 지나도 남아야 할 기억을.",
        "",
        "세 인장이 하나의 빛으로 이어질 때 마지막 길이 열릴 것이다."
    ].join("\n")
};

clues.last_shore_record = {
    id:"last_shore_record",
    title:"섬이 남긴 마지막 이야기",
    region:"forest",
    location:"마지막 해안",
    category:"story",

    content:[
        "우리는 언젠가 이 섬을 떠나야 한다는 것을 알고 있었다.",
        "",
        "그러나 떠난다는 것이 모든 것을 잊는다는 뜻은 아니다.",
        "",
        "수호자에게 부탁한다.",
        "우리의 기억을 지키되, 섬의 시간을 영원히 붙잡아 두지는 말아 달라.",
        "",
        "언젠가 이곳에 도착할 여행자에게.",
        "우리가 살았던 날들을 기억해 주기를.",
        "",
        "그리고 당신의 선택으로 이 섬에 새로운 시간이 흐르기를."
    ].join("\n")
};
