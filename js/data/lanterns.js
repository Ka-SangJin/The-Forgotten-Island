
import {clues} from "./clues.js";

export function registerLanterns(scenes) {
    const boat = scenes.boat_07;

    if (!boat) {
        throw Error("Boat scene missing");
    }

    if (!boat.hotspots.some(
        h=>h.id==="boat_lanterns"
    )) {
        boat.hotspots.push({
            id:"boat_lanterns",
            type:"inspect",
            label:"뱃머리의 희미한 흔적",

            message:
                "둥근 홈 주위에 일곱 개의 작은 점이 새겨져 있다.",

            x:40,
            y:34,
            width:20,
            height:18
        });
    }

    clues.boat_memory = {
        id:"boat_memory",

        title:"일곱 번째 배의 기억",

        region:"pier",

        location:"일곱 번째 배",

        category:"record",

        content:[
            "10월 17일, 마지막 출항.",
            "",
            "여섯 척의 배가 차례로 섬을 떠났다.",
            "마지막 배에는 등불을 켜지 않았다.",
            "",
            "아이가 잠에서 깨어나면",
            "이 섬을 다시 찾아올지도 모르니까.",
            "",
            "나는 아이의 손에 작은 황동 새를 쥐여 주었다.",
            "날개 아래에는 아이의 이름을 새겼다.",
            "",
            "그리고 배를 밀어냈다.",
            "",
            "기록의 끝에 적힌 이름.",
            "",
            "그것은 내 이름이었다."
        ].join("\n")
    };
}
