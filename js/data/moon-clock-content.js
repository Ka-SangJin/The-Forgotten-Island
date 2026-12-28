import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/moon-clock/";

export function clockBackground(s) {
    return root + (
        s.flags.moonClockActivated
            ? "moonlit_clock_chamber_activated.webp"
            : "moonlit_clock_chamber.webp"
    );
}

export function registerMoonClock(scenes) {
    const garden = scenes.rain_garden;

    if (!garden) throw Error("Rain garden missing");

    if (scenes.moon_clock) return;

    const path = garden.hotspots.find(
        h => h.id === "rain_garden_clock_path"
    );

    if (!path) throw Error("Moon clock path missing");

    Object.assign(path,{
        type:"move",
        target:"moon_clock",
        label:"달빛 시계의 방으로",
        direction:"forward"
    });

    delete path.message;

    scenes.moon_clock = {
        id:"moon_clock",
        region:"forest",
        name:"달빛 시계의 방",
        placeholder:"forest",

        get background() {
            return clockBackground(gameState);
        },

        get description() {
            return gameState.flags.moonClockActivated
                ? "달빛을 머금은 천문 시계가 다시 움직이고 있다."
                : "오래된 천문 시계가 멈춰 있다. 부품 하나가 사라진 듯하다.";
        },

        hotspots:[
            {
                id:"read_moon_clock_record",
                type:"clue",
                clue:"moon_clock_record",
                label:"시계지기의 기록",
                x:4,y:20,width:23,height:39
            },
            {
                id:"moon_clock_device",
                type:"inspect",
                label:"달빛 시계",
                message:"달의 위상을 나타내는 장치다.",
                x:27,y:10,width:45,height:62,
                conditions:{
                    flags:{moonClockActivated:false}
                }
            },
            {
                id:"inspect_activated_clock",
                type:"inspect",
                label:"움직이는 천문 시계",
                message:"시계의 문양이 달빛을 받아 빛나고 있다.",
                x:28,y:10,width:44,height:40,
                conditions:{
                    flags:{moonClockActivated:true}
                }
            },
            {
                id:"claim_lunar_sigil",
                type:"inspect",
                label:"달의 인장 획득",
                message:"달의 인장이 놓여 있다.",
                x:37,y:53,width:26,height:25,
                conditions:{
                    flags:{
                        moonClockActivated:true,
                        lunarSigilClaimed:false
                    }
                }
            },
            {
                id:"moon_clock_memory_path",
                type:"inspect",
                label:"기억의 다리로 이어지는 길",
                message:"창 너머로 푸른빛이 흐르는 다리가 보인다.",
                x:76,y:14,width:23,height:55,
                conditions:{
                    flags:{
                        moonClockActivated:true,
                        lunarSigilClaimed:true
                    }
                }
            },
            {
                id:"leave_moon_clock",
                type:"move",
                target:"rain_garden",
                label:"비의 정원으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}