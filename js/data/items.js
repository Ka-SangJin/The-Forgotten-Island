export const items = {
    crowbar: {
        id: "crowbar",

        name: "낡은 쇠지렛대",

        description:
            "오랜 시간 바닷물에 노출된 쇠지렛대. 녹이 슬었지만 단단한 물체를 들어 올리는 데 사용할 수 있을 것 같다.",

        category: "tool",

        image:
            "./assets/items/crowbar.webp",

        icon: "🔧",

        combinable: false
    },

    stone_disc: {
        id: "stone_disc",

        name: "고대 원형 석판",

        description:
            "태양과 달, 파도를 닮은 문양이 새겨진 원형 석판이다. 이 섬의 오래된 건축물과 관련이 있는 것 같다.",

        category: "key",

        image:
            "./assets/items/stone_disc.webp",

        icon: "🪨",

        combinable: false
    }
};

items.brass_heron = {
    id: "brass_heron",

    name: "황동 왜가리",

    icon: "🪶",

    description:
        "작은 황동 새. 날개 아래에 내 이름이 새겨져 있다.",

    combinable: false
};


items.pier_key = {
    id: "pier_key",

    name: "선착장 열쇠",

    icon: "🗝️",

    category: "key",

    combinable: false,

    description:
        "소금기가 밴 작은 황동 열쇠. 손잡이에 배 한 척과 숫자 7이 새겨져 있다."
};


items.star_plate = {
    id: "star_plate",

    name: "별자리 황동판",

    category: "key",

    icon: "✧",

    combinable: false,

    description:
        "일곱 개의 구멍이 뚫린 황동판. 뒷면에는 ‘등대의 불을 빌려라’라고 새겨져 있다."
};


items.star_plate.combinable = true;

items.photo_paper = {
    id: "photo_paper",

    name: "푸른 감광지",

    icon: "▧",

    category: "material",

    combinable: true,

    description:
        "빛이 닿으면 하얀 자국이 남는다. 일곱 개의 구멍이 있는 판을 겹쳐 보자."
};

items.star_print = {
    id: "star_print",

    name: "일곱 별의 인화지",

    icon: "✧",

    category: "key",

    combinable: false,

    image:
        "./assets/items/star_print.webp",

    description:
        "여섯 별은 호를 그리며 이어진다. 홀로 떨어진 일곱 번째 별 아래에 작은 글씨가 떠올랐다. ‘물이 물러나면 정원의 빈자리를 찾아라.’"
};


items.glass_seed = {
    id: "glass_seed",

    name: "유리 씨앗",

    icon: "💧",

    category: "key",

    combinable: false,

    description:
        "손에 쥐자 안쪽에 작은 물결이 생긴다. 수정 동굴의 지하 호수와 같은 빛이다."
};

// Island Art 15
items.brass_heron.image = "./assets/items/brass_heron.webp";
items.pier_key.image = "./assets/items/pier_key.webp";
items.star_plate.image = "./assets/items/star_plate.webp";
items.photo_paper.image = "./assets/items/photo_paper.webp";
items.star_print.image = "./assets/items/star_print.webp";
items.glass_seed.image = "./assets/items/glass_seed.webp";


items.crystal_pearl = {
    id: "crystal_pearl",
    name: "수정 진주",
    category: "key",
    image: "./assets/items/crystal_pearl.webp",
    icon: "◉",
    combinable: false,

    description:
        "빛에 비추면 작은 배 일곱 척이 떠오른다. 마지막 배에만 노를 젓는 사람이 없다."
};


items.keeper_lantern={
    id:"keeper_lantern",

    name:"수호자의 등불",

    category:"tool",

    image:"./assets/items/keeper_lantern.png",

    icon:"🏮",

    combinable:true,

    description:
        "오래된 황동 등불. 기름통이 있어야 할 자리에 작은 구형 공간이 있다. 손잡이에 왜가리 문양이 새겨져 있다."
};

items.keeper_key={
    id:"keeper_key",

    name:"수호자의 열쇠",

    category:"key",

    image:"./assets/items/keeper_key.png",

    icon:"🗝️",

    combinable:false,

    description:
        "청록색 보석이 박힌 오래된 열쇠. 손잡이에는 태양과 파도를 닮은 문양이 새겨져 있다."
};


items.crystal_pearl.combinable=true;

items.memory_lantern={
    id:"memory_lantern",

    name:"기억의 등불",

    category:"tool",

    image:"./assets/items/memory_lantern.png",

    icon:"🏮",

    combinable:false,

    description:
        "수정 진주의 빛을 머금은 등불. 불꽃도 기름도 없지만 은은한 푸른빛이 흐른다. 이 빛을 비추면 지워진 흔적을 읽을 수 있을 것 같다."
};

items.name_tablet={
    id:"name_tablet",

    name:"이름을 잃은 석판",

    category:"key",

    image:"./assets/items/name_tablet.png",

    icon:"▣",

    combinable:false,

    description:
        "가장자리에 황동 테두리가 둘러진 작은 석판. 중앙에는 무언가 새겨져 있었던 것 같지만 지금은 아무것도 보이지 않는다."
};


items.bell_clapper={
    id:"bell_clapper",

    name:"청동 종의 추",

    category:"key",

    image:"./assets/items/bell_clapper.png",

    icon:"🔔",

    combinable:false,

    description:
        "오랫동안 물속에 잠겨 있던 청동 추. 표면에 일곱 개의 작은 홈과 파도 문양이 새겨져 있다."
};


items.golden_seed = {
    id: "golden_seed",
    name: "황금 씨앗",
    category: "key",
    image: "./assets/items/golden_seed.webp",
    icon: "✦",
    combinable: false,

    description:
        "오래된 온실에서 피어난 꽃의 씨앗. 손바닥에 올려놓으면 따뜻한 온기가 느껴진다."
};
items.astronomical_disc = {
    id: "astronomical_disc",
    name: "천문 원판",
    category: "key",
    image: "./assets/items/astronomical_disc.webp",
    icon: "◉",
    combinable: false,
    description:
        "여섯 천체 문양이 새겨진 오래된 청동 원판. 전망대의 중앙 장치와 크기가 일치한다."
};

items.lost_bronze_gear = {
    id: "lost_bronze_gear",
    name: "청동 톱니바퀴",
    category: "key",
    image: "./assets/items/lost_bronze_gear.webp",
    icon: "⚙",
    combinable: false,
    description:
        "바람의 탑에서 발견한 오래된 청동 톱니바퀴. 정교한 시계 장치의 일부로 보인다."
};

items.lunar_sigil = {
    id:"lunar_sigil",
    name:"달의 인장",
    category:"key",
    image:"./assets/items/lunar_sigil.webp",
    icon:"☾",
    combinable:false,
    description:"달빛 시계에서 발견한 삼각형의 인장. 푸른 달빛이 깃들어 있다."
};

items.solar_sigil = {
    id:"solar_sigil",
    name:"태양의 인장",
    category:"key",
    image:"./assets/items/solar_sigil.webp",
    icon:"☀",
    combinable:false,
    description:"섬의 마지막 주민이 남긴 원형 인장. 따뜻한 황금빛을 머금고 있다."
};

items.stellar_sigil = {
    id:"stellar_sigil",
    name:"별의 인장",
    category:"key",
    image:"./assets/items/stellar_sigil.webp",
    icon:"✦",
    combinable:false,
    description:"폭포 뒤에 숨겨져 있던 마름모 형태의 인장. 푸른 별빛이 깃들어 있다."
};
