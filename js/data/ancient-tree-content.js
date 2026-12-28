import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/";

export function treeBackground(s) {
    return root + "ancient-tree/" + (
        s.flags.ancientTreeOpened
            ? "ancient_tree_open.webp"
            : "ancient_tree.webp"
    );
}

export function registerAncientTree(scenes) {
    const tower = scenes.wind_tower;

    if (!tower) throw Error("Wind tower missing");

    if (scenes.ancient_tree) return;

    tower.hotspots.push({
        id:"enter_ancient_tree",
        type:"move",
        target:"ancient_tree",
        label:"고대 나무로 이어지는 숲길",
        direction:"right",
        x:76,y:10,width:23,height:30,
        conditions:{
            flags:{windTowerSolved:true}
        }
    });

    scenes.ancient_tree = {
        id:"ancient_tree",
        region:"forest",
        name:"고대 나무",
        placeholder:"forest",

        get background() {
            return treeBackground(gameState);
        },

        get description() {
            return gameState.flags.ancientTreeOpened
                ? "오래된 뿌리 사이로 길이 열렸다."
                : "거대한 나무가 오래된 석문을 감싸고 있다.";
        },

        hotspots:[
            {
                id:"read_ancient_tree_record",
                type:"clue",
                clue:"ancient_tree_record",
                label:"생명의 기록",
                x:4,y:25,width:23,height:40
            },
            {
                id:"ancient_tree_device",
                type:"inspect",
                label:"생명의 봉인 장치",
                message:"세 개의 석조 장치가 놓여 있다.",
                x:26,y:49,width:48,height:28,
                conditions:{
                    flags:{ancientTreeOpened:false}
                }
            },
            {
                id:"inspect_ancient_tree_door",
                type:"inspect",
                label:"닫힌 석문",
                message:"나무의 뿌리가 석문을 단단히 감싸고 있다.",
                x:35,y:12,width:30,height:35,
                conditions:{
                    flags:{ancientTreeOpened:false}
                }
            },
            {
                id:"enter_ancient_tree_interior",
                type:"move",
                target:"ancient_tree_interior",
                label:"나무 내부로",
                direction:"forward",
                x:35,y:12,width:30,height:40,
                conditions:{
                    flags:{ancientTreeOpened:true}
                }
            },
            {
                id:"leave_ancient_tree",
                type:"move",
                target:"wind_tower",
                label:"바람의 탑으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };

    scenes.ancient_tree_interior = {
        id:"ancient_tree_interior",
        region:"forest",
        name:"생명의 방",
        placeholder:"forest",
        background:root +
            "ancient-tree/ancient_tree_interior.webp",

        description:
            "거대한 뿌리가 오래된 석조 공간을 감싸고 있다.",

        hotspots:[
            {
                id:"read_tree_inner_record",
                type:"clue",
                clue:"tree_inner_record",
                label:"섬의 생명에 관한 기록",
                x:4,y:25,width:26,height:46
            },
            {
                id:"inspect_tree_altar",
                type:"inspect",
                label:"생명의 제단",
                message:"작은 잎의 문양에서 따뜻한 빛이 흘러나온다.",
                x:34,y:35,width:30,height:40
            },
            {
                id:"enter_secret_passage",
                type:"move",
                target:"secret_passage",
                label:"숨겨진 통로로",
                direction:"right",
                x:73,y:12,width:26,height:58
            },
            {
                id:"leave_tree_interior",
                type:"move",
                target:"ancient_tree",
                label:"고대 나무 밖으로",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };

    scenes.secret_passage = {
        id:"secret_passage",
        region:"forest",
        name:"숨겨진 통로",
        placeholder:"forest",

        background:root +
            "secret-passage/secret_passage.webp",

        description:
            "푸른 수정과 오래된 수로를 따라 계단이 이어진다.",

        hotspots:[
            {
                id:"inspect_secret_crystals",
                type:"inspect",
                label:"빛나는 수정",
                message:"수정 속에서 희미한 물결이 움직인다.",
                x:4,y:25,width:24,height:45
            },
            {
                id:"secret_floodgate_path",
                type:"inspect",
                label:"수로 너머의 길",
                message:"멀리 거대한 수문이 보인다.",
                x:36,y:10,width:30,height:48
            },
            {
                id:"leave_secret_passage",
                type:"move",
                target:"ancient_tree_interior",
                label:"생명의 방으로 돌아가기",
                direction:"back",
                x:37,y:82,width:26,height:17
            }
        ]
    };
}