import { gameState } from "../core/state.js";

export function registerRainGarden(scenes) {
    const floodgate = scenes.forgotten_floodgate;

    if (!floodgate) {
        throw Error("Floodgate scene missing");
    }

    if (scenes.rain_garden) return;

    const path = floodgate.hotspots.find(
        h => h.id === "floodgate_garden_path"
    );

    if (!path) {
        throw Error("Rain garden path missing");
    }

    Object.assign(path,{
        type:"move",
        target:"rain_garden",
        label:"비의 정원으로",
        direction:"forward"
    });

    delete path.message;

    scenes.rain_garden = {
        id:"rain_garden",
        region:"forest",
        name:"비의 정원",
        placeholder:"forest",

        background:
            "./assets/backgrounds/rain-garden/rain_garden.webp",

        get description() {
            return gameState.flags.rainGardenRestored
                ? "빗물이 오래된 수로를 따라 흐르며 정원을 적신다."
                : "빗방울이 떨어지지만 오래된 수로는 서로 끊어져 있다.";
        },

        hotspots:[
            {
                id:"read_rain_garden_record",
                type:"clue",
                clue:"rain_garden_record",
                label:"정원사의 물길 기록",
                x:4,y:15,width:23,height:34
            },
            {
                id:"rain_garden_device",
                type:"inspect",
                label:"빗물 연결 장치",
                message:"세 개의 수로가 연결되어 있다.",
                x:29,y:30,width:43,height:47,
                conditions:{
                    flags:{rainGardenRestored:false}
                }
            },
            {
                id:"inspect_restored_rain_garden",
                type:"inspect",
                label:"복원된 물길",
                message:"맑은 빗물이 정원 전체로 흐르고 있다.",
                x:29,y:30,width:43,height:47,
                conditions:{
                    flags:{rainGardenRestored:true}
                }
            },
            {
                id:"rain_garden_clock_path",
                type:"inspect",
                label:"시계탑으로 이어지는 길",
                message:"멀리 오래된 천문 시계가 보인다.",
                x:75,y:12,width:24,height:52,
                conditions:{
                    flags:{rainGardenRestored:true}
                }
            },
            {
                id:"leave_rain_garden",
                type:"move",
                target:"forgotten_floodgate",
                label:"잊혀진 수문으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}