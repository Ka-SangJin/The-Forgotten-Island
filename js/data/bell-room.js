
import {gameState} from "../core/state.js";
import {clues} from "./clues.js";

export function bellBackground(s){
    return s.flags.bellDrained
        ? "./assets/backgrounds/temple/drained_bell.png"
        : "./assets/backgrounds/temple/submerged_bell.png";
}

export function registerBellRoom(scenes){
    const wall=scenes.name_wall;

    if(!wall){
        throw Error("Name wall missing");
    }

    if(wall.hotspots.some(
        h=>h.id==="enter_bell_room"
    )){
        return;
    }

    const passage=wall.hotspots.find(
        h=>h.id==="bell_passage_pending"
    );

    if(!passage){
        throw Error("Bell passage missing");
    }

    passage.message=
        "돌벽이 통로를 막고 있다. 사라진 이름을 먼저 되찾아야 할 것 같다.";

    passage.conditions={
        flags:{
            bellPassageUnlocked:false
        }
    };

    wall.hotspots.push({
        id:"enter_bell_room",
        type:"move",
        target:"bell_room",
        direction:"right",

        label:"종의 방으로",

        x:passage.x,
        y:passage.y,
        width:passage.width,
        height:passage.height,

        conditions:{
            flags:{
                bellPassageUnlocked:true
            }
        }
    });

    scenes.bell_room={
        id:"bell_room",

        region:"temple",

        name:"물에 잠긴 종의 방",

        placeholder:"temple",

        get background(){
            return bellBackground(gameState);
        },

        get description(){
            if(gameState.flags.bellRung){
                return "종소리는 멈췄지만 물길 너머에서 희미한 울림이 돌아온다.";
            }

            if(gameState.flags.bellDrained){
                return "물이 빠진 바닥에 오래된 석조 상자가 드러났다.";
            }

            return "거대한 청동 종이 고요한 물 위에 매달려 있다. 돌길의 끝은 물에 잠겨 있다.";
        },

        hotspots:[
            {
                id:"bell_gate",
                type:"inspect",
                label:"청동 수문 장치",

                message:
                    "서로 연결된 톱니바퀴가 남아 있다.",

                x:7,
                y:35,
                width:18,
                height:32
            },

            {
                id:"bell_body",
                type:"inspect",
                label:"거대한 청동 종",

                message:
                    "오래된 종이다.",

                x:40,
                y:23,
                width:20,
                height:41
            },

            {
                id:"bell_rope",
                type:"inspect",
                label:"낡은 밧줄",

                message:
                    "종에 연결된 밧줄이다.",

                x:60.5,
                y:5,
                width:8,
                height:71
            },

            {
                id:"bell_chest",
                type:"inspect",
                label:"물속에 감춰졌던 상자",

                message:
                    "젖은 석조 상자다.",

                x:38,
                y:65,
                width:11,
                height:12,

                conditions:{
                    flags:{
                        bellDrained:true
                    }
                }
            },

            {
                id:"bell_arch",
                type:"inspect",
                label:"어두운 석조 통로",

                message:
                    "통로 안쪽에는 오래전 무너진 돌무더기가 쌓여 있다.",

                x:78,
                y:25,
                width:20,
                height:40
            },

            {
                id:"leave_bell_room",
                type:"move",
                target:"name_wall",
                direction:"back",

                label:"이름의 석벽으로",

                x:37,
                y:82,
                width:26,
                height:17
            }
        ]
    };

    clues.bell_memory={
        id:"bell_memory",

        title:"일곱 번째 종소리",

        region:"temple",

        location:"물에 잠긴 종의 방",

        category:"record",

        content:[
            "종이 울렸다.",
            "",
            "첫 번째 울림에 마을이 떠올랐다.",
            "두 번째 울림에 선착장이 떠올랐다.",
            "세 번째 울림에 작은 황동 새가 떠올랐다.",
            "",
            "그리고 마지막 울림.",
            "",
            "나는 배 위에서 울고 있었다.",
            "누군가 내 손을 놓으며 웃고 있었다.",
            "",
            "절대로 뒤돌아보지 말라고 했다.",
            "",
            "하지만 나는 뒤돌아보았다.",
            "",
            "그 사람이 서 있던 자리에는",
            "이미 오래된 돌이 자라나고 있었다.",
            "",
            "이제야 알 것 같다.",
            "왜 그 신전에 돌아갈 때마다",
            "그토록 마음이 편안했는지."
        ].join("\n")
    };
}
