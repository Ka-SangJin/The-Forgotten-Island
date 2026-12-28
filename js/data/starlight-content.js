import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/starlight/";

export function starlightBackground(s) {
    return root + (
        s.flags.starlightActivated
            ? "starlight_sanctuary_activated.webp"
            : "starlight_sanctuary.webp"
    );
}

export function registerStarlight(scenes) {
    const waterfall = scenes.waterfall_hideout;

    if (!waterfall) throw Error("Waterfall missing");

    if (scenes.starlight_sanctuary) return;

    const path = waterfall.hotspots.find(
        h => h.id === "waterfall_starlight_path"
    );

    if (!path) throw Error("Starlight path missing");

    Object.assign(path,{
        type:"move",
        target:"starlight_sanctuary",
        label:"별빛 성소로",
        direction:"forward"
    });

    delete path.message;

    scenes.starlight_sanctuary = {
        id:"starlight_sanctuary",
        region:"forest",
        name:"별빛 성소",
        placeholder:"forest",

        get background() {
            return starlightBackground(gameState);
        },

        get description() {
            return gameState.flags.starlightActivated
                ? "별빛과 황금빛이 하나가 되어 성소의 오래된 문양을 밝힌다."
                : "별이 가득한 하늘 아래 세 인장을 기다리는 제단이 있다.";
        },

        hotspots:[
            {
                id:"read_starlight_record",
                type:"inspect",
                label:"별빛 성소의 기록",
                message:"오래된 문장이 새겨져 있다.",
                x:4,y:24,width:23,height:45
            },
            {
                id:"starlight_device",
                type:"inspect",
                label:"세 인장의 제단",
                message:"세 개의 홈과 두 개의 회전 고리가 있다.",
                x:28,y:32,width:44,height:43,
                conditions:{
                    flags:{starlightActivated:false}
                }
            },
            {
                id:"inspect_starlight_beam",
                type:"inspect",
                label:"깨어난 성소",
                message:"수많은 기억이 별빛처럼 떠오르고 있다.",
                x:28,y:15,width:44,height:60,
                conditions:{
                    flags:{starlightActivated:true}
                }
            },
            {
                id:"enter_last_shore",
                type:"move",
                target:"last_shore",
                label:"마지막 해안으로",
                direction:"right",
                x:76,y:15,width:23,height:56,
                conditions:{
                    flags:{starlightActivated:true}
                }
            },
            {
                id:"leave_starlight_sanctuary",
                type:"move",
                target:"waterfall_hideout",
                label:"폭포 은신처로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };

    scenes.last_shore = {
        id:"last_shore",
        region:"forest",
        name:"마지막 해안",
        placeholder:"forest",

        background:
            "./assets/backgrounds/last-shore/last_shore.webp",

        get description() {
            return gameState.flags.lastShoreCompleted
                ? "모든 기억을 되새겼다. 이제 섬의 운명을 결정할 시간이다."
                : "잔잔한 파도와 붉은 하늘. 긴 여정의 끝에서 섬의 마지막 이야기가 기다린다.";
        },

        hotspots:[
            {
                id:"read_last_shore_record",
                type:"inspect",
                label:"섬의 마지막 기록",
                message:"오래된 기록이 해안에 남아 있다.",
                x:4,y:30,width:25,height:43
            },
            {
                id:"last_shore_memory",
                type:"inspect",
                label:"마지막 기억",
                message:"바다를 바라보며 지나온 여정을 떠올린다.",
                x:29,y:20,width:43,height:53,
                conditions:{
                    flags:{lastShoreCompleted:false}
                }
            },
            {
                id:"inspect_last_shore_boat",
                type:"inspect",
                label:"오래된 배",
                message:"오랜 세월 동안 아무도 타지 않은 배가 남아 있다.",
                x:5,y:5,width:23,height:24
            },
            {
                id:"last_shore_final_path",
                type:"inspect",
                label:"섬의 중심부로 이어지는 통로",
                message:"수호자가 기다리는 섬의 중심부로 길이 이어진다.",
                x:76,y:15,width:23,height:56,
                conditions:{
                    flags:{lastShoreCompleted:true}
                }
            },
            {
                id:"leave_last_shore",
                type:"move",
                target:"starlight_sanctuary",
                label:"별빛 성소로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}