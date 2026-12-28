import { gameState } from "../core/state.js";

const cloudRoot = "./assets/backgrounds/cloud-altar/";
const waterfallRoot = "./assets/backgrounds/waterfall/";

export function cloudBackground(s) {
    return cloudRoot + (
        s.flags.cloudAltarActivated
            ? "cloud_altar_activated.webp"
            : "cloud_altar.webp"
    );
}

export function chestBackground(s) {
    return waterfallRoot + (
        s.flags.waterfallChestOpened
            ? "waterfall_chest_open.webp"
            : "waterfall_chest_detail.webp"
    );
}

export function registerCloudWaterfall(scenes) {
    const home = scenes.forgotten_home;

    if (!home) throw Error("Forgotten home missing");

    if (scenes.cloud_altar) return;

    const path = home.hotspots.find(
        h => h.id === "forgotten_home_cloud_path"
    );

    if (!path) throw Error("Cloud altar path missing");

    Object.assign(path,{
        type:"move",
        target:"cloud_altar",
        label:"구름 제단으로",
        direction:"forward"
    });

    delete path.message;

    scenes.cloud_altar = {
        id:"cloud_altar",
        region:"forest",
        name:"구름 제단",
        placeholder:"forest",

        get background() {
            return cloudBackground(gameState);
        },

        get description() {
            return gameState.flags.cloudAltarActivated
                ? "황금빛이 구름 사이를 지나 산 아래의 폭포를 비춘다."
                : "구름 위에 오래된 제단과 빛을 반사하는 장치가 남아 있다.";
        },

        hotspots:[
            {
                id:"read_cloud_altar_record",
                type:"inspect",
                label:"구름 제단의 기록",
                message:"오래된 석판이 놓여 있다.",
                x:4,y:26,width:24,height:42
            },
            {
                id:"cloud_altar_device",
                type:"inspect",
                label:"빛의 반사 장치",
                message:"두 인장을 위한 홈과 반사경이 있다.",
                x:28,y:28,width:44,height:48,
                conditions:{
                    flags:{cloudAltarActivated:false}
                }
            },
            {
                id:"inspect_cloud_light",
                type:"inspect",
                label:"황금빛 제단",
                message:"빛이 구름 아래의 폭포를 가리킨다.",
                x:28,y:28,width:44,height:48,
                conditions:{
                    flags:{cloudAltarActivated:true}
                }
            },
            {
                id:"enter_waterfall_hideout",
                type:"move",
                target:"waterfall_hideout",
                label:"폭포 은신처로",
                direction:"right",
                x:76,y:13,width:23,height:55,
                conditions:{
                    flags:{cloudAltarActivated:true}
                }
            },
            {
                id:"leave_cloud_altar",
                type:"move",
                target:"forgotten_home",
                label:"잊혀진 집으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };

    scenes.waterfall_hideout = {
        id:"waterfall_hideout",
        region:"forest",
        name:"폭포 은신처",
        placeholder:"forest",

        background:
            "./assets/backgrounds/waterfall/waterfall_hideout.webp",

        get description() {
            return gameState.flags.stellarSigilClaimed
                ? "폭포 뒤의 은신처에서 마지막 인장을 발견했다."
                : "폭포 뒤에 감춰진 작은 공간. 오래된 상자와 두루마리가 남아 있다.";
        },

        hotspots:[
            {
                id:"read_waterfall_record",
                type:"inspect",
                label:"오래된 두루마리",
                message:"물의 여정에 관한 기록이 있다.",
                x:4,y:24,width:25,height:46
            },
            {
                id:"waterfall_chest_device",
                type:"inspect",
                label:"봉인된 상자",
                message:"네 문양이 새겨진 상자다.",
                x:29,y:35,width:43,height:42,
                conditions:{
                    flags:{waterfallChestOpened:false}
                }
            },
            {
                id:"claim_stellar_sigil",
                type:"inspect",
                label:"열린 상자 조사",
                message:"별의 인장이 상자 안에 있다.",
                x:29,y:35,width:43,height:42,
                conditions:{
                    flags:{
                        waterfallChestOpened:true,
                        stellarSigilClaimed:false
                    }
                }
            },
            {
                id:"inspect_empty_waterfall_chest",
                type:"inspect",
                label:"빈 상자",
                message:"별의 인장을 이미 획득했다.",
                x:29,y:35,width:43,height:42,
                conditions:{
                    flags:{stellarSigilClaimed:true}
                }
            },
            {
                id:"waterfall_starlight_path",
                type:"inspect",
                label:"별빛 성소로 이어지는 길",
                message:"폭포 너머로 별빛이 스며드는 통로가 보인다.",
                x:76,y:12,width:23,height:59,
                conditions:{
                    flags:{stellarSigilClaimed:true}
                }
            },
            {
                id:"leave_waterfall_hideout",
                type:"move",
                target:"cloud_altar",
                label:"구름 제단으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}