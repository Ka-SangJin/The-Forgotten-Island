import { scenes } from "../data/scenes.js";

export const expansionRegions = [
    {
        id:"mist-valley",
        title:"안개의 계곡",
        scenes:[
            "mist_bridge",
            "mist_greenhouse",
            "greenhouse_interior",
            "valley_observatory",
            "wind_tower"
        ]
    },
    {
        id:"ancient-waterway",
        title:"고대의 수로",
        scenes:[
            "ancient_tree",
            "ancient_tree_interior",
            "secret_passage",
            "forgotten_floodgate",
            "rain_garden"
        ]
    },
    {
        id:"lost-memory",
        title:"잊혀진 기억",
        scenes:[
            "moon_clock",
            "memory_bridge",
            "memory_archive",
            "forgotten_home"
        ]
    },
    {
        id:"starlight-path",
        title:"별빛의 여정",
        scenes:[
            "cloud_altar",
            "waterfall_hideout",
            "starlight_sanctuary",
            "last_shore"
        ]
    },
    {
        id:"guardian-depths",
        title:"수호자의 지하 성소",
        scenes:[
            "memory_stairs",
            "memory_hall",
            "keeper_room",
            "keeper_desk",
            "name_wall",
            "bell_room"
        ]
    }
];

const expandedIds = new Set(
    expansionRegions.flatMap(g=>g.scenes)
);

function makeGroup(state,group,ids) {
    const visited = new Set([
        ...(state.visitedScenes ?? []),
        state.currentScene
    ]);

    const valid = [...new Set(ids)].filter(
        id => Object.hasOwn(scenes,id)
    );

    const places = valid
        .filter(id=>visited.has(id))
        .map(id=>({
            id,
            name:scenes[id].name,
            current:id===state.currentScene
        }));

    return {
        ...group,
        title:places.length
            ? group.title
            : "미탐험",
        places,
        total:valid.length,
        count:places.length,
        current:places.some(p=>p.current)
    };
}

export function buildExpansionMap(state) {
    return expansionRegions.map(group=>
        makeGroup(
            state,
            {
                id:group.id,
                title:group.title
            },
            group.scenes
        )
    );
}

export function buildDetailedMap(state,baseMap) {

    const groups = baseMap.groups.map(group=>{

        const ids = Object.keys(scenes).filter(
            id =>
                scenes[id].region===group.id &&
                !expandedIds.has(id)
        );

        return makeGroup(state,group,ids);
    });

    const expansions = buildExpansionMap(state);

    const allGroups = [...groups,...expansions];

    return {
        groups,
        expansions,
        allGroups,
        count:allGroups.reduce(
            (n,g)=>n+g.places.length,0
        ),
        total:Object.keys(scenes).length
    };
}