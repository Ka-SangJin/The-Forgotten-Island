
import {clues} from "./clues.js";

export const hiddenMarks=[
    {
        id:"feather",
        symbol:"𓆃",
        name:"깃털",
        x:26,
        y:39,
        message:"날개 아래에 새겨진 이름."
    },
    {
        id:"wave",
        symbol:"≋",
        name:"파도",
        x:65,
        y:57,
        message:"마지막 배를 떠나보낸 바다."
    },
    {
        id:"star",
        symbol:"✧",
        name:"별",
        x:49,
        y:24,
        message:"다시 돌아오겠다는 약속."
    }
];

export function registerNameWall(scenes){
    const hall=scenes.memory_hall;

    if(!hall){
        throw Error("Memory hall missing");
    }

    if(hall.hotspots.some(
        h=>h.id==="enter_name_wall"
    )){
        return;
    }

    hall.hotspots.push({
        id:"enter_name_wall",
        type:"move",
        target:"name_wall",
        direction:"forward",
        label:"이름이 새겨진 석벽",

        x:39,
        y:7,
        width:22,
        height:20,

        conditions:{
            flags:{
                memoryHallAwakened:true
            }
        }
    });

    scenes.name_wall={
        id:"name_wall",

        region:"temple",

        name:"이름의 석벽",

        background:
            "./assets/backgrounds/temple/wall_of_names.png",

        placeholder:"temple",

        description:
            "수없이 많은 이름이 돌벽을 가득 채우고 있다. 단 한 곳만 비어 있다.",

        hotspots:[
            {
                id:"name_wall_surface",
                type:"inspect",
                label:"지워진 이름들",

                message:
                    "희미한 흔적들이 남아 있다.",

                x:18,
                y:10,
                width:55,
                height:46
            },

            {
                id:"name_wall_tablet",
                type:"inspect",
                label:"석판을 놓는 받침대",

                message:
                    "직사각형의 홈이 있다.",

                x:38,
                y:57,
                width:25,
                height:23
            },

            {
                id:"name_wall_water",
                type:"inspect",
                label:"벽 아래의 물길",

                message:
                    "물길 너머에서 아주 낮은 진동이 전해진다. 커다란 금속이 울리는 소리 같다.",

                x:3,
                y:58,
                width:28,
                height:22
            },

            {
                id:"bell_passage_pending",
                type:"inspect",
                label:"어두운 물의 통로",

                message:
                    "통로 안쪽에서 물이 흐르는 소리가 들린다.",

                x:76,
                y:24,
                width:23,
                height:50
            },

            {
                id:"leave_name_wall",
                type:"move",
                target:"memory_hall",
                direction:"back",
                label:"기억의 회랑으로",

                x:37,
                y:82,
                width:26,
                height:17
            }
        ]
    };

    clues.erased_name={
        id:"erased_name",

        title:"지워진 마지막 이름",

        region:"temple",

        location:"이름의 석벽",

        category:"record",

        content:[
            "돌벽 위에 남은 마지막 기록.",
            "",
            "섬을 떠난 자는 섬을 잊는다.",
            "섬에 남은 자는 자신의 이름을 잃는다.",
            "",
            "그러나 양쪽 모두를 기억하는 사람이 있다면",
            "사라진 이름은 다시 돌아올 것이다.",
            "",
            "빛이 닿자 석판 위에 글자가 떠올랐다.",
            "",
            "가장 먼저 나타난 것은 내 이름이었다.",
            "",
            "그리고 그 옆에 또 하나의 이름이 있었다.",
            "",
            "이상하게도 그 이름을 읽으려 할 때마다",
            "아주 오래전 누군가의 목소리가 떠오른다.",
            "",
            "‘종이 울리면 눈을 감으렴.’"
        ].join("\n")
    };
}
