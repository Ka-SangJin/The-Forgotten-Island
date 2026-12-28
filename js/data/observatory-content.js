import { gameState } from "../core/state.js";

const root = "./assets/backgrounds/valley/";

export function observatoryBackground(s) {
    if (s.flags.observatoryActivated) {
        return root + "valley_observatory_activated.webp";
    }

    return root + (
        s.environment.timeOfDay === "night"
            ? "valley_observatory_night.webp"
            : "valley_observatory.webp"
    );
}

export function registerObservatory(scenes) {
    const greenhouse = scenes.mist_greenhouse;

    if (!greenhouse) {
        throw Error("Greenhouse scene missing");
    }

    if (scenes.valley_observatory) return;

    greenhouse.hotspots.push({
        id: "enter_valley_observatory",
        type: "move",
        target: "valley_observatory",
        label: "계곡 전망대로",
        direction: "right",
        x: 75, y: 24, width: 24, height: 49,
        conditions: {
            flags: { greenhouseBloomed: true }
        }
    });

    scenes.valley_observatory = {
        id: "valley_observatory",
        region: "forest",
        name: "계곡 전망대",
        placeholder: "forest",

        get background() {
            return observatoryBackground(gameState);
        },

        get description() {
            return gameState.flags.observatoryActivated
                ? "별빛을 머금은 장치가 조용히 움직이고 있다."
                : "세 개의 기둥이 오래된 천체 관측 장치를 둘러싸고 있다.";
        },

        hotspots: [
            {
                id: "read_observatory_record",
                type: "clue",
                clue: "observatory_record",
                label: "관측자의 기록",
                x: 5, y: 17, width: 23, height: 52
            },
            {
                id: "collect_astronomical_disc",
                type: "collect",
                item: "astronomical_disc",
                label: "천문 원판",
                x: 76, y: 42, width: 21, height: 29,
                conditions: {
                    flags: {
                        observatoryDiscInstalled: false
                    }
                }
            },
            {
                id: "observatory_device",
                type: "inspect",
                label: "천체 관측 장치",
                message: "세 개의 고리가 겹쳐 있다.",
                x: 30, y: 30, width: 40, height: 45,
                conditions: {
                    flags: {
                        observatoryActivated: false
                    }
                }
            },
            {
                id: "observatory_awakened",
                type: "inspect",
                label: "깨어난 별자리 장치",
                message: "별빛이 새로운 길을 가리키고 있다.",
                x: 30, y: 30, width: 40, height: 45,
                conditions: {
                    flags: {
                        observatoryActivated: true
                    }
                }
            },
            {
                id: "observatory_wind_path",
                type: "inspect",
                label: "바람이 불어오는 길",
                message: "멀리 오래된 탑의 종소리가 들린다.",
                x: 76, y: 8, width: 23, height: 30,
                conditions: {
                    flags: {
                        observatoryActivated: true
                    }
                }
            },
            {
                id: "leave_valley_observatory",
                type: "move",
                target: "mist_greenhouse",
                label: "온실로 돌아가기",
                direction: "back",
                x: 37, y: 82, width: 26, height: 17
            }
        ]
    };
}