
export function registerGuardianMemory(scenes){
    const temple=scenes.temple_01;

    if(!temple){
        throw Error("Temple missing");
    }

    if(temple.hotspots.some(
        h=>h.id==="enter_memory_stairs"
    )){
        return;
    }

    const floor=temple.hotspots.find(
        h=>h.id==="inspect_temple_floor"
    );

    if(!floor){
        throw Error("Temple floor missing");
    }

    floor.label="신전 바닥의 문양";

    floor.conditions={
        flags:{
            guardianMemoryOpened:false
        }
    };

    temple.hotspots.push({
        id:"enter_memory_stairs",
        type:"move",
        target:"memory_stairs",
        direction:"forward",
        label:"열린 지하 계단",

        x:floor.x,
        y:floor.y,
        width:floor.width,
        height:floor.height,

        conditions:{
            flags:{
                guardianMemoryOpened:true
            }
        }
    });

    scenes.memory_stairs={
        id:"memory_stairs",

        region:"temple",

        name:"신전 지하 계단",

        background:
            "./assets/backgrounds/temple/memory_stairs.png",

        placeholder:"temple",

        description:
            "수호자 아래로 오래된 계단이 이어진다. 이상하다. 처음 보는 곳인데도 길을 알고 있는 기분이다.",

        hotspots:[
            {
                id:"inspect_memory_lantern",
                type:"inspect",
                label:"벽에 걸린 등불",

                message:
                    "등불의 손잡이에 작은 왜가리가 새겨져 있다. 기름은 오래전에 말라버렸다.",

                x:9,
                y:21,
                width:22,
                height:40
            },

            {
                id:"inspect_memory_relief",
                type:"inspect",
                label:"벽면의 부조",

                message:
                    "여섯 개의 돌기둥과 그 중심에 선 작은 아이. 아이의 손에는 등불이 들려 있다.",

                x:72,
                y:20,
                width:24,
                height:44
            },

            {
                id:"memory_hall_pending",
                type:"inspect",
                label:"푸른빛이 새어 나오는 통로",

                message:
                    "계단 너머에서 희미한 물소리가 들린다.",

                x:36,
                y:25,
                width:28,
                height:39
            },

            {
                id:"memory_stairs_return",
                type:"move",
                target:"temple_01",
                direction:"back",
                label:"수호자의 신전으로",

                x:37,
                y:81,
                width:26,
                height:18
            }
        ]
    };
}
