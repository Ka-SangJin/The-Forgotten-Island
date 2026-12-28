
import {clues} from "./clues.js";

export function registerKeeperRoom(scenes){
    const hall=scenes.memory_hall;

    if(!hall){
        throw Error("Memory hall missing");
    }

    if(hall.hotspots.some(
        h=>h.id==="enter_keeper_room"
    )){
        return;
    }

    const passage=hall.hotspots.find(
        h=>h.id==="keeper_room_pending"
    );

    if(!passage){
        throw Error("Keeper passage missing");
    }

    passage.label="닫힌 기록실";

    passage.message=
        "문틈으로 희미한 빛이 보인다. 회랑의 기둥과 연결된 장치인 것 같다.";

    passage.conditions={
        flags:{
            memoryHallAwakened:false
        }
    };

    hall.hotspots.push({
        id:"enter_keeper_room",
        type:"move",
        target:"keeper_room",
        direction:"left",
        label:"수호자의 기록실",

        x:passage.x,
        y:passage.y,
        width:passage.width,
        height:passage.height,

        conditions:{
            flags:{
                memoryHallAwakened:true
            }
        }
    });

    scenes.keeper_room={
        id:"keeper_room",
        region:"temple",

        name:"수호자의 기록실",

        background:
            "./assets/backgrounds/temple/keeper_room.png",

        placeholder:"temple",

        description:
            "작은 방 안에는 오래된 나무 냄새가 남아 있다. 누군가 조금 전까지 이곳에 있었던 것 같다.",

        hotspots:[
            {
                id:"keeper_bed",
                type:"inspect",
                label:"낡은 침대",

                message:
                    "베개 아래에서 작은 나무 조각을 발견했다. 어린아이가 배를 만들다 만 것 같다.",

                x:3,
                y:42,
                width:31,
                height:32
            },

            {
                id:"keeper_window",
                type:"inspect",
                label:"작은 창문",

                message:
                    "지하 깊은 곳인데도 햇빛이 들어온다. 창문 밖은 눈부신 빛 때문에 아무것도 보이지 않는다.",

                x:40,
                y:7,
                width:23,
                height:31
            },

            {
                id:"keeper_cabinet",
                type:"inspect",
                label:"수호자의 나무장",

                message:
                    "유난히 단단하게 잠긴 서랍이 하나 있다. 자물쇠에 청록색 돌이 박혀 있다.",

                x:70,
                y:14,
                width:27,
                height:46
            },

            {
                id:"enter_keeper_desk",
                type:"move",
                target:"keeper_desk",
                direction:"forward",
                label:"수호자의 책상",

                x:35,
                y:48,
                width:34,
                height:31
            },

            {
                id:"keeper_room_return",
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

    scenes.keeper_desk={
        id:"keeper_desk",
        region:"temple",

        name:"수호자의 책상",

        background:
            "./assets/backgrounds/temple/keeper_desk.png",

        placeholder:"temple",

        description:
            "펼쳐진 일기장과 낡은 등불, 그리고 누군가에게 보내지 못한 편지가 놓여 있다.",

        hotspots:[
            {
                id:"read_keeper_diary",
                type:"clue",
                clue:"keeper_diary",
                label:"수호자의 일기장",

                x:1,
                y:18,
                width:36,
                height:57
            },

            {
                id:"collect_keeper_lantern",
                type:"collect",
                item:"keeper_lantern",
                label:"수호자의 등불",

                x:39,
                y:5,
                width:23,
                height:75,

                conditions:{
                    flags:{
                        collected_collect_keeper_lantern:false
                    }
                }
            },

            {
                id:"read_keeper_letter",
                type:"clue",
                clue:"keeper_letter",
                label:"왜가리 인장이 찍힌 편지",

                x:65,
                y:31,
                width:33,
                height:34
            },

            {
                id:"collect_keeper_key",
                type:"collect",
                item:"keeper_key",
                label:"청록색 보석이 박힌 열쇠",

                x:65,
                y:69,
                width:24,
                height:22,

                conditions:{
                    flags:{
                        collected_collect_keeper_key:false
                    }
                }
            },

            {
                id:"keeper_desk_return",
                type:"move",
                target:"keeper_room",
                direction:"back",
                label:"책상에서 물러나기",

                x:37,
                y:82,
                width:26,
                height:17
            }
        ]
    };

    clues.keeper_diary={
        id:"keeper_diary",

        title:"수호자의 일기",

        region:"temple",

        location:"수호자의 책상",

        category:"record",

        content:[
            "10월 14일",
            "",
            "오늘도 이름 하나가 사라졌다.",
            "마을 사람들은 그가 누구였는지 기억하지 못한다.",
            "",
            "하지만 나는 기억한다.",
            "그가 매일 아침 선착장에서 그물을 손질했다는 것을.",
            "",
            "10월 15일",
            "",
            "종을 울렸으나 아무 일도 일어나지 않았다.",
            "종이 울리지 않는 것이 아니다.",
            "우리가 그 소리를 잊어가고 있는 것이다.",
            "",
            "10월 16일",
            "",
            "사람들을 떠나보내기로 했다.",
            "내가 이곳에 남는다면 아직 늦지 않았다.",
            "",
            "수호자의 자리는 한 사람의 기억으로 유지된다.",
            "그 대가가 무엇인지 이제야 알겠다."
        ].join("\n")
    };

    clues.keeper_letter={
        id:"keeper_letter",

        title:"보내지 못한 편지",

        region:"temple",

        location:"수호자의 책상",

        category:"record",

        content:[
            "사랑하는 아이에게.",
            "",
            "네가 이 편지를 읽고 있다면",
            "결국 다시 돌아왔구나.",
            "",
            "너는 어릴 적에도 약속을 잘 지키는 아이였다.",
            "",
            "혹시 나를 찾고 있다면",
            "신전의 돌 앞에 잠시 앉아 있거라.",
            "",
            "네가 처음 이 섬에서 눈을 떴을 때부터",
            "나는 계속 그곳에 있었단다.",
            "",
            "그리고 부탁이 하나 있다.",
            "",
            "등불 안에 호수의 빛을 담아라.",
            "그 빛만이 지워진 이름을 다시 보여 줄 것이다.",
            "",
            "부디 나를 기억하려 애쓰지 말거라.",
            "나는 이미 충분히 행복했으니."
        ].join("\n")
    };
}
