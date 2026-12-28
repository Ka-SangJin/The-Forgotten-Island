import { getExpansionHint } from "./expansion-hints.js";

export function getHint(s) {
    const expansion = getExpansionHint(s);

    if (expansion) {
        return expansion;
    }
    const f = s.flags;

    const solved = (id, flag) =>
        s.solvedPuzzles.includes(id) ||
        f[flag] === true;

    const has = id =>
        s.inventory.includes(id);

    const clue = id =>
        s.discoveredClues.includes(id);

    const night =
        s.environment.timeOfDay === "night";

    const low =
        s.environment.tide === "low";

    const here = (...ids) =>
        ids.includes(s.currentScene);

    const hint = (id, ...steps) => ({
        id,
        steps
    });

    if (
        solved(
            "island_balance",
            "islandBalanceRestored"
        )
    ) {
        const memories = [
            {
                id: "garden_memory",
                place: "달의 정원",
                advice: "정원의 기억 장치를 다시 조사하자."
            },
            {
                id: "boat_memory",
                place: "잊혀진 선착장",
                advice: "배에 남겨진 일곱 등불의 비밀을 확인하자."
            },
            {
                id: "keeper_promise",
                place: "지하 기억의 회랑",
                advice: "수호자가 남긴 기억의 연결을 복원하자."
            },
            {
                id: "erased_name",
                place: "이름의 벽",
                advice: "기억의 등불로 숨겨진 이름을 찾아보자."
            },
            {
                id: "bell_memory",
                place: "가라앉은 종의 방",
                advice: "종을 복원하고 잊혀진 울림을 되찾자."
            },
            {
                id: "sunken_departure_record",
                place: "가라앉은 신전",
                advice: "섬을 떠난 사람들의 기록을 찾아보자."
            },
            {
                id: "sunken_core_record",
                place: "섬의 중심부",
                advice: "중심 장치 주변에 남겨진 기록을 조사하자."
            }
        ];

        const missing = memories.filter(
            memory => !clue(memory.id)
        );

        if (missing.length === 0) {
            return hint(
                "ending",

                "잊혀졌던 일곱 기억이 모두 이어졌다.",

                "이제 섬의 과거와 진실을 이해할 수 있다.",

                "섬의 중심부에서 깨어난 중심 장치를 다시 누르고 마지막 선택을 하자."
            );
        }

        const next = missing[0];

        return hint(
            "ending",

            `일곱 기억 중 ${7 - missing.length}개를 발견했다.`,

            `아직 ${next.place}에 잊혀진 기억이 남아 있다.`,

            `${next.advice} 마지막 결정을 내리기 전에는 다른 지역으로 돌아갈 수 있다.`
        );
    }

    if (!solved("forest_gate", "forestGateOpened")) {

        if (has("stone_disc")) {
            return hint(
                "gate",

                "돌문의 홈을 살펴보자.",

                "홈의 모양과 가방 속 물건을 비교해 보자.",

                "고대 원형 석판을 선택하고 숲속 돌문의 원형 장치에 사용하자."
            );
        }

        if (solved("wreck_planks", "wreckOpened")) {
            return hint(
                "disc",

                "열린 틈 안에 남은 물건이 있다.",

                "난파선 내부를 다시 조사하자.",

                "숨겨진 공간에서 고대 원형 석판을 챙기자."
            );
        }

        if (has("crowbar")) {
            return hint(
                "wreck",

                "나무판 사이에 틈이 있다.",

                "판자를 들어 올릴 연장이 필요하다.",

                "낡은 쇠지렛대를 선택한 뒤 난파선의 판자를 누르자."
            );
        }

        return hint(
            "tool",

            "맨손으로 열기 어려운 곳이 있다.",

            "해변 일대의 물건을 가까이 조사해 보자.",

            "낡은 쇠지렛대를 찾아 난파선으로 가져가자."
        );
    }

    if (
        !f.firstRelicsAcquired &&
        !s.acquiredRelics.includes("relic_moon")
    ) {
        return hint(
            "relic",

            "돌길 끝에 누군가 남긴 흔적이 있다.",

            "수호자의 신전을 조사하자.",

            "수호자 주변에서 태양과 달의 유물을 찾자."
        );
    }

    if (
        !solved(
            "village_lighthouse_gate",
            "lighthouseUnlocked"
        )
    ) {
        return hint(
            "village",

            "마을에 남은 기록과 광장의 모양을 비교하자.",

            clue("village_square_symbol")

                ? "J로 광장 문양을 다시 확인하자."

                : night

                    ? "지금 마을 광장에서 문양을 찾아보자."

                    : "광장의 흔적은 달빛 아래에서 나타난다.",

            "달의 유물로 밤을 만들고 광장에서 확인한 순서대로 등대 입구 장치의 문양을 누르자."
        );
    }

    if (
        !solved(
            "lighthouse_light",
            "lighthouseActivated"
        ) &&
        !f.caveUnlocked
    ) {
        return hint(
            "light",

            "등대의 빛이 어디서 빗나가는지 살펴보자.",

            night

                ? "빛이 처음 꺾이는 거울부터 맞춰 보자."

                : "달의 유물로 밤을 만든 뒤 전망실로 가자.",

            "밤에 광원과 가장 가까운 거울부터 다음 거울로 빛을 보내고 마지막 빛을 수신부로 향하게 하자."
        );
    }

    if (
        !solved(
            "cave_tide_device",
            "tideRelicsUnlocked"
        ) &&
        !f.tideRelicsAcquired
    ) {
        return hint(
            "cave",

            "등대의 신호가 새로운 길을 열었다.",

            here("cave_01", "cave_02", "cave_03")

                ? "지하 호수 너머 수정의 방을 조사하자."

                : "수호자의 신전에서 수정 동굴로 가는 길을 찾자.",

            "수정의 방 기록에 나타난 순서를 조수 장치의 문양과 대조하자."
        );
    }

    if (
        !f.tideRelicsAcquired &&
        ![
            "relic_low_tide",
            "relic_high_tide"
        ].every(
            id => s.acquiredRelics.includes(id)
        )
    ) {
        return hint(
            "tide",

            "봉인이 풀린 자리를 살펴보자.",

            "수정의 방에 아직 가져갈 것이 있다.",

            "밀물과 썰물의 유물을 모두 챙기자."
        );
    }

    if (
        !solved(
            "garden_memory_device",
            "gardenMemoryUnlocked"
        )
    ) {
        if (
            !here("garden_01", "garden_02") &&
            !f.gardenShortcutOpened
        ) {
            return hint(
                "coast",

                "물에 잠긴 길을 떠올려 보자.",

                low

                    ? "지금 해안 절벽을 살펴보자."

                    : "제단에서 썰물의 유물을 사용하자.",

                "썰물에 해안 돌계단을 따라 달의 정원에 들어가자."
            );
        }

        return hint(
            "garden",

            "기둥에 새겨진 흔적은 빛에 따라 달라진다.",

            clue("garden_moon_symbols")

                ? "J로 달빛 문양을 다시 확인하자."

                : night

                    ? "여섯 기둥의 문양을 조사하자."

                    : "밤으로 바꾼 뒤 여섯 기둥을 살펴보자.",

            "해안의 비문과 달빛에 드러난 문양을 대조해 기억 장치에 순서대로 입력하자."
        );
    }

    if (
        !solved(
            "sunken_seal",
            "sunkenSealOpened"
        )
    ) {
        if (
            !here(
                "sunken_01",
                "sunken_02",
                "sunken_core"
            )
        ) {
            return hint(
                "entrance",

                "정원에 남은 기억이 다음 길의 열쇠다.",

                clue("garden_memory")

                    ? "수면 아래 숨은 길을 찾자."

                    : "정원의 기억 장치를 다시 조사하자.",

                low

                    ? "정원에서 가라앉은 신전으로 향하는 길을 찾자."

                    : "제단에서 썰물로 바꾸고 신전 입구를 찾아보자."
            );
        }

        return hint(
            "seal",

            "회랑의 봉인은 오래된 규칙을 따른다.",

            "신전에서 봉인에 관한 기록을 읽자.",

            "기록의 문양 순서를 확인하고 봉인 장치에 같은 순서로 입력하자."
        );
    }

    return hint(
        "balance",

        "한 고리를 움직일 때 함께 움직이는 고리를 살펴보자.",

        "섬의 중심부에서 균형의 원리를 읽고 홀로 움직이는 고리를 마지막에 남겨 두자.",

        "태양 → 달 → 밀물 → 썰물 순으로 각 고리를 맞추자. 앞에서 맞춘 고리는 다시 누르지 말자."
    );
}
