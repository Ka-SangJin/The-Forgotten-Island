import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/memory-bridge/";

export function memoryBridgeBackground(s) {
    return root + (
        s.flags.memoryBridgeOpened
            ? "memory_bridge_open.webp"
            : "memory_bridge.webp"
    );
}

export function registerMemoryBridge(scenes) {
    const clock = scenes.moon_clock;

    if (!clock) throw Error("Moon clock missing");

    if (scenes.memory_bridge) return;

    const path = clock.hotspots.find(
        h => h.id === "moon_clock_memory_path"
    );

    if (!path) throw Error("Memory bridge path missing");

    Object.assign(path,{
        type:"move",
        target:"memory_bridge",
        label:"기억의 다리로",
        direction:"forward"
    });

    delete path.message;

    scenes.memory_bridge = {
        id:"memory_bridge",
        region:"forest",
        name:"기억의 다리",
        placeholder:"forest",

        get background() {
            return memoryBridgeBackground(gameState);
        },

        get description() {
            return gameState.flags.memoryBridgeOpened
                ? "봉인이 풀리고 오래된 다리 끝에 길이 열렸다."
                : "푸른 지하 호수 위로 오래된 돌다리가 이어진다.";
        },

        hotspots:[
            {
                id:"read_memory_bridge_record",
                type:"inspect",
                label:"기억의 석판",
                message:"오래된 문장이 새겨져 있다.",
                x:4,y:28,width:24,height:42
            },
            {
                id:"memory_bridge_device",
                type:"inspect",
                label:"기억의 봉인",
                message:"네 문양이 새겨진 봉인이다.",
                x:29,y:20,width:43,height:52,
                conditions:{
                    flags:{memoryBridgeOpened:false}
                }
            },
            {
                id:"inspect_bridge_lantern",
                type:"inspect",
                label:"오래된 등불",
                message:"오랜 시간이 지났지만 등불은 희미하게 빛난다.",
                x:76,y:25,width:22,height:43
            },
            {
                id:"enter_memory_archive",
                type:"move",
                target:"memory_archive",
                label:"기록 보관소로",
                direction:"forward",
                x:30,y:12,width:41,height:62,
                conditions:{
                    flags:{memoryBridgeOpened:true}
                }
            },
            {
                id:"leave_memory_bridge",
                type:"move",
                target:"moon_clock",
                label:"달빛 시계의 방으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };

    scenes.memory_archive = {
        id:"memory_archive",
        region:"forest",
        name:"기억의 기록 보관소",
        placeholder:"forest",

        background:
            "./assets/backgrounds/memory-archive/memory_archive.webp",

        description:
            "수많은 기록이 원형 서가에 남아 있다. 이곳에는 섬의 마지막 기억이 보관되어 있다.",

        hotspots:[
            {
                id:"read_archive_resident_record",
                type:"inspect",
                label:"마지막 주민의 기록",
                message:"낡은 기록이 책상 위에 놓여 있다.",
                x:30,y:38,width:40,height:36
            },
            {
                id:"read_archive_sanctuary_record",
                type:"inspect",
                label:"별빛 성소에 관한 기록",
                message:"세 인장에 관한 문서가 있다.",
                x:4,y:15,width:24,height:48
            },
            {
                id:"inspect_archive_shelves",
                type:"inspect",
                label:"오래된 서가",
                message:"섬의 역사와 주민들의 이름이 기록되어 있다.",
                x:28,y:4,width:45,height:25
            },
            {
                id:"enter_forgotten_home",
                type:"move",
                target:"forgotten_home",
                label:"잊혀진 집으로",
                direction:"right",
                x:76,y:15,width:23,height:54
            },
            {
                id:"leave_memory_archive",
                type:"move",
                target:"memory_bridge",
                label:"기억의 다리로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };

    scenes.forgotten_home = {
        id:"forgotten_home",
        region:"forest",
        name:"잊혀진 집",
        placeholder:"forest",

        background:
            "./assets/backgrounds/forgotten-home/forgotten_home.webp",

        description:
            "아무도 돌아오지 않는 작은 집. 멈춘 시계와 오래된 물건들이 주인의 흔적을 간직하고 있다.",

        hotspots:[
            {
                id:"read_forgotten_home_diary",
                type:"inspect",
                label:"마지막 일기",
                message:"누군가의 일기가 남아 있다.",
                x:4,y:33,width:26,height:39
            },
            {
                id:"inspect_home_clock",
                type:"inspect",
                label:"멈춘 시계",
                message:"시계는 오래전 어느 날의 시간을 가리킨다.",
                x:30,y:5,width:29,height:28
            },
            {
                id:"inspect_home_toy",
                type:"inspect",
                label:"작은 나무 배",
                message:"누군가 바다 너머의 세상을 꿈꾸며 만든 것 같다.",
                x:32,y:42,width:25,height:28
            },
            {
                id:"claim_solar_sigil",
                type:"inspect",
                label:"오래된 보관함",
                message:"보관함 안에 작은 인장이 있다.",
                x:62,y:39,width:33,height:34,
                conditions:{
                    flags:{solarSigilClaimed:false}
                }
            },
            {
                id:"forgotten_home_cloud_path",
                type:"inspect",
                label:"산으로 이어지는 길",
                message:"멀리 구름 위로 솟은 산봉우리가 보인다.",
                x:76,y:5,width:23,height:30,
                conditions:{
                    flags:{solarSigilClaimed:true}
                }
            },
            {
                id:"leave_forgotten_home",
                type:"move",
                target:"memory_archive",
                label:"기록 보관소로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}