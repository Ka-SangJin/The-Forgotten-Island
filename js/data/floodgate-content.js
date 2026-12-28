import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/floodgate/";

export function floodgateBackground(s) {
    return root + (
        s.flags.floodgateOpened
            ? "forgotten_floodgate_open.webp"
            : "forgotten_floodgate.webp"
    );
}

export function registerFloodgate(scenes) {
    const passage = scenes.secret_passage;

    if (!passage) {
        throw Error("Secret passage missing");
    }

    if (scenes.forgotten_floodgate) return;

    const path = passage.hotspots.find(
        h => h.id === "secret_floodgate_path"
    );

    if (!path) {
        throw Error("Floodgate path missing");
    }

    Object.assign(path,{
        type:"move",
        target:"forgotten_floodgate",
        label:"잊혀진 수문으로",
        direction:"forward",
        conditions:{
            flags:{ancientTreeOpened:true}
        }
    });

    delete path.message;

    scenes.forgotten_floodgate = {
        id:"forgotten_floodgate",
        region:"forest",
        name:"잊혀진 수문",
        placeholder:"forest",

        get background() {
            return floodgateBackground(gameState);
        },

        get description() {
            return gameState.flags.floodgateOpened
                ? "수문이 열리고 맑은 물이 오래된 수로를 따라 흐른다."
                : "거대한 청동 수문이 섬의 오래된 수로를 가로막고 있다.";
        },

        hotspots:[
            {
                id:"read_floodgate_record",
                type:"clue",
                clue:"floodgate_record",
                label:"수문 관리자의 기록",
                x:4,y:15,width:22,height:32
            },
            {
                id:"floodgate_device",
                type:"inspect",
                label:"수위 조절 장치",
                message:"세 개의 수위 조절기가 연결되어 있다.",
                x:73,y:23,width:25,height:51,
                conditions:{
                    flags:{floodgateOpened:false}
                }
            },
            {
                id:"floodgate_wheel",
                type:"inspect",
                label:"거대한 수문 바퀴",
                message:"수로의 균형을 맞춰야 바퀴가 움직일 것 같다.",
                x:5,y:49,width:22,height:28,
                conditions:{
                    flags:{floodgateOpened:false}
                }
            },
            {
                id:"inspect_closed_floodgate",
                type:"inspect",
                label:"닫힌 청동 수문",
                message:"수압 때문에 수문을 움직일 수 없다.",
                x:32,y:12,width:37,height:60,
                conditions:{
                    flags:{floodgateOpened:false}
                }
            },
            {
                id:"floodgate_garden_path",
                type:"inspect",
                label:"수문 너머의 길",
                message:"다리 너머로 빗물에 젖은 정원이 보인다.",
                x:32,y:12,width:37,height:60,
                conditions:{
                    flags:{floodgateOpened:true}
                }
            },
            {
                id:"leave_floodgate",
                type:"move",
                target:"secret_passage",
                label:"숨겨진 통로로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}