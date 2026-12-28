
import {gameState} from "../core/state.js";
import {clues} from "./clues.js";

export const memories=[
    {
        id:"child",
        name:"아이",
        description:
            "작은 날개 아래에 내 이름을 새겨 주었다. 언젠가 집을 찾을 수 있도록."
    },
    {
        id:"sailor",
        name:"뱃사공",
        description:
            "별조차 보이지 않던 밤, 나는 두 개의 바늘을 믿고 마지막 배를 밀어냈다."
    },
    {
        id:"keeper",
        name:"수호자",
        description:
            "모두가 떠난 뒤에도 나는 매일 해가 질 때마다 작은 불을 밝혔다."
    }
];

export const traces=[
    {
        id:"lantern",
        name:"낡은 등불",
        description:"오랫동안 불꽃을 품었던 유리."
    },
    {
        id:"heron",
        name:"황동 왜가리",
        description:"날개 아래에 작은 이름이 새겨져 있다."
    },
    {
        id:"compass",
        name:"항해 나침반",
        description:"서로 다른 방향을 가리키는 두 개의 바늘."
    }
];

export function hallBackground(s){
    return s.flags.memoryHallAwakened
        ? "./assets/backgrounds/temple/memory_hall_awakened.png"
        : "./assets/backgrounds/temple/memory_hall.png";
}

export function registerMemoryHall(scenes){
    const stairs=scenes.memory_stairs;

    if(!stairs){
        throw Error("Memory stairs missing");
    }

    if(stairs.hotspots.some(
        h=>h.id==="enter_memory_hall"
    )){
        return;
    }

    const index=stairs.hotspots.findIndex(
        h=>h.id==="memory_hall_pending"
    );

    if(index<0){
        throw Error("Stair passage missing");
    }

    stairs.hotspots[index]={
        id:"enter_memory_hall",
        type:"move",
        target:"memory_hall",
        direction:"forward",
        label:"기억의 회랑",
        x:36,
        y:25,
        width:28,
        height:39
    };

    scenes.memory_hall={
        id:"memory_hall",

        region:"temple",

        name:"기억의 회랑",

        get background(){
            return hallBackground(gameState);
        },

        placeholder:"temple",

        description:
            "여섯 개의 기둥이 물을 둘러싸고 있다. 수면에는 천장이 아닌 별들이 비친다.",

        hotspots:[
            {
                id:"memory_left_pillars",
                type:"inspect",
                label:"사람들의 기억",

                message:
                    "왼쪽 기둥에는 아이와 뱃사공, 그리고 마지막 수호자의 흔적이 남아 있다.",

                x:19,
                y:28,
                width:26,
                height:37
            },

            {
                id:"memory_right_pillars",
                type:"inspect",
                label:"남겨진 물건들",

                message:
                    "오른쪽 기둥에는 등불과 황동 새, 나침반이 새겨져 있다.",

                x:55,
                y:28,
                width:26,
                height:37
            },

            {
                id:"memory_link_device",
                type:"inspect",
                label:"기억을 잇는 장치",

                message:
                    "서로의 기억을 찾아야 한다.",

                x:37,
                y:65,
                width:26,
                height:16
            },

            {
                id:"memory_hall_book",
                type:"inspect",
                label:"오래된 기록대",

                message:
                    "사람은 사라져도 물건은 기억한다. 잃어버린 것들을 다시 이어라.",

                x:82,
                y:44,
                width:17,
                height:32
            },

            {
                id:"keeper_room_pending",
                type:"inspect",
                label:"회랑 왼쪽의 통로",

                message:
                    "통로 안쪽에 오래된 나무 문이 보인다.",

                x:1,
                y:25,
                width:17,
                height:42
            },

            {
                id:"memory_hall_sealed",
                type:"inspect",
                label:"중앙의 봉인",

                message:
                    "희미한 빛이 돌벽 안쪽에서 새어 나온다.",

                x:45,
                y:28,
                width:10,
                height:32,

                conditions:{
                    flags:{
                        memoryHallAwakened:false
                    }
                }
            },

            {
                id:"memory_hall_record",
                type:"clue",
                clue:"keeper_promise",
                label:"깨어난 기억",

                x:45,
                y:28,
                width:10,
                height:32,

                conditions:{
                    flags:{
                        memoryHallAwakened:true
                    }
                }
            },

            {
                id:"leave_memory_hall",
                type:"move",
                target:"memory_stairs",
                direction:"back",
                label:"지하 계단으로",

                x:37,
                y:82,
                width:26,
                height:17
            }
        ]
    };

    clues.keeper_promise={
        id:"keeper_promise",

        title:"마지막 수호자의 약속",

        region:"temple",

        location:"기억의 회랑",

        category:"record",

        content:[
            "10월 17일. 모든 배가 떠난 밤.",
            "",
            "아이는 마지막까지 내 옷자락을 놓지 않았다.",
            "",
            "다시 돌아오겠다고 했다.",
            "모두의 이름을 잊지 않겠다고 했다.",
            "",
            "나는 거짓말을 했다.",
            "",
            "조금만 기다리면 나도 뒤따라가겠다고.",
            "",
            "하지만 누군가는 이곳에 남아야 했다.",
            "섬이 마지막 사람의 이름까지 잊어버리지 않도록.",
            "",
            "내일이면 나는 더 이상 이 모습이 아닐 것이다."
        ].join("\n")
    };
}
