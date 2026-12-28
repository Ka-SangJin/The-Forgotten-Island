import { getGreenhouseHint } from "./greenhouse.js";
import { getMistBridgeHint } from "./mist-bridge.js";
import { getObservatoryHint } from "./observatory.js";

import { getWindTowerHint } from "./wind-tower.js";

import { getAncientTreeHint } from "./ancient-tree.js";

import { getFloodgateHint } from "./floodgate.js";

import { getRainGardenHint } from "./rain-garden.js";

import { getMoonClockHint } from "./moon-clock.js";

import { getMemoryBridgeHint } from "./memory-bridge.js";

import { getCloudWaterfallHint } from "./cloud-waterfall.js";

import { getStarlightHint } from "./starlight.js";

export function getExpansionHint(s) {
    const starlightHint = getStarlightHint(s);

    if (starlightHint) {
        return starlightHint;
    }
    const cloudWaterfallHint = getCloudWaterfallHint(s);

    if (cloudWaterfallHint) {
        return cloudWaterfallHint;
    }
    const memoryBridgeHint = getMemoryBridgeHint(s);

    if (memoryBridgeHint) {
        return memoryBridgeHint;
    }
    const moonClockHint = getMoonClockHint(s);

    if (moonClockHint) {
        return moonClockHint;
    }
    const rainGardenHint = getRainGardenHint(s);

    if (rainGardenHint) {
        return rainGardenHint;
    }
    const floodgateHint = getFloodgateHint(s);

    if (floodgateHint) {
        return floodgateHint;
    }
    const ancientTreeHint = getAncientTreeHint(s);

    if (ancientTreeHint) {
        return ancientTreeHint;
    }
    const windTowerHint = getWindTowerHint(s);

    if (windTowerHint) {
        return windTowerHint;
    }
    const observatoryHint = getObservatoryHint(s);

    if (observatoryHint) {
        return observatoryHint;
    }
    const greenhouseHint = getGreenhouseHint(s);

    if (greenhouseHint) {
        return greenhouseHint;
    }

    const bridgeHint = getMistBridgeHint(s);

    if (bridgeHint) {
        return bridgeHint;
    }

    const f = s.flags;

    const has = id => s.inventory.includes(id);
    const clue = id => s.discoveredClues.includes(id);
    const here = (...ids) => ids.includes(s.currentScene);

    const solved = (id, flag) =>
        s.solvedPuzzles.includes(id) ||
        f[flag] === true;

    const hint = (id, ...steps) => ({ id, steps });

    // Crystal flower
    if (here("cave_02", "cave_bloom", "cave_flower")) {
        if (!has("crystal_pearl")) {
            if (!solved("lake_bloom", "lakeBloomed")) {
                if (f.tideRelicsAcquired) {
                    return hint(
                        "exp-bloom",
                        "호수 아래에 아직 발견하지 못한 것이 있다.",
                        "시간과 조수에 따라 수면의 모습이 달라진다.",
                        "환경을 바꾸며 지하 호수의 물을 조사하자."
                    );
                }
            } else {
                return hint(
                    "exp-pearl",
                    "수면 위에 새로운 길이 나타났다.",
                    "석단 위에서 빛나는 수정꽃을 조사하자.",
                    "수정꽃의 중심에서 수정 진주를 획득하자."
                );
            }
        }
    }

    // Seventh boat
    if (here("boat_07") && !clue("boat_memory")) {
        if (!has("crystal_pearl")) {
            return hint(
                "exp-boat-pearl",
                "뱃머리의 둥근 홈이 비어 있다.",
                "호수에서 발견할 수 있는 빛나는 물건이 필요하다.",
                "수정꽃에서 수정 진주를 획득해 돌아오자."
            );
        }

        return hint(
            "exp-boat",
            "일곱 개의 작은 흔적이 남아 있다.",
            "수정 진주와 배의 등불 사이에 관계가 있다.",
            "수정 진주를 선택하고 뱃머리의 장치를 조사하자."
        );
    }

    // Guardian memory
    if (
        here("temple_01") &&
        clue("boat_memory") &&
        !solved("guardian_memory", "guardianMemoryOpened")
    ) {
        return hint(
            "exp-guardian",
            "신전의 바닥에 새로운 의미가 생겼다.",
            "배의 기억과 황동 새의 흔적을 떠올려 보자.",
            "수정 진주와 황동 왜가리를 준비하고 신전 바닥의 문양을 조사하자."
        );
    }

    if (here("memory_stairs")) {
        return hint(
            "exp-stairs",
            "계단 아래에서 희미한 빛이 보인다.",
            "벽의 부조와 등불을 살펴보자.",
            "푸른빛이 새어 나오는 통로를 따라 기억의 회랑으로 들어가자."
        );
    }

    // Memory hall
    if (here("memory_hall")) {
        if (!solved("memory_links", "memoryHallAwakened")) {
            return hint(
                "exp-memory-links",
                "사람과 물건은 서로의 기억을 간직한다.",
                "각 인물의 설명과 물건의 특징을 비교하자.",
                "아이와 황동 왜가리, 뱃사공과 나침반, 수호자와 등불을 연결하자."
            );
        }

        if (!clue("keeper_promise")) {
            return hint(
                "exp-keeper-promise",
                "중앙의 봉인이 깨어났다.",
                "회랑 중앙에 새로운 기록이 나타났다.",
                "깨어난 기억을 조사해 수호자의 약속을 기록하자."
            );
        }

        if (!clue("erased_name")) {
            return hint(
                "exp-hall-next",
                "회랑에서 새로운 길이 열렸다.",
                "왼쪽 기록실에는 수호자의 물건이 남아 있다.",
                "기록실을 조사한 뒤 이름의 석벽으로 향하자."
            );
        }

        if (!clue("bell_memory")) {
            return hint(
                "exp-hall-bell",
                "석벽 너머에서 울림이 느껴진다.",
                "사라진 이름을 되찾으면서 새로운 길이 열렸다.",
                "이름의 석벽을 지나 종의 방으로 들어가자."
            );
        }
    }

    // Keeper room
    if (here("keeper_room", "keeper_desk")) {
        if (!clue("keeper_letter") || !clue("keeper_diary")) {
            return hint(
                "exp-keeper-records",
                "수호자가 남긴 기록이 있다.",
                "책상 위의 일기장과 편지를 살펴보자.",
                "두 기록을 모두 읽어 등불의 비밀을 알아내자."
            );
        }

        if (
            !has("keeper_lantern") &&
            !has("memory_lantern") &&
            !f.crafted_awaken_lantern
        ) {
            return hint(
                "exp-keeper-lantern",
                "책상 위에 오래된 등불이 남아 있다.",
                "편지에서 언급한 물건을 찾아보자.",
                "수호자의 책상에서 등불을 획득하자."
            );
        }

        if (!solved("keeper_cabinet", "keeperCabinetOpened")) {
            if (!has("keeper_key")) {
                return hint(
                    "exp-keeper-key",
                    "나무장의 서랍이 잠겨 있다.",
                    "자물쇠의 청록색 장식을 기억하자.",
                    "책상에서 청록색 보석이 박힌 열쇠를 찾아보자."
                );
            }

            return hint(
                "exp-keeper-cabinet",
                "열쇠와 자물쇠의 장식이 닮았다.",
                "책상에서 발견한 열쇠를 사용해 보자.",
                "수호자의 열쇠를 선택하고 나무장을 조사하자."
            );
        }

        if (!has("memory_lantern") && !f.crafted_awaken_lantern) {
            return hint(
                "exp-craft-lantern",
                "등불에는 아직 빛이 없다.",
                "편지에 적힌 호수의 빛을 떠올려 보자.",
                "수호자의 등불과 수정 진주를 조합하자."
            );
        }
    }

    // Name wall
    if (here("name_wall") && !clue("erased_name")) {
        if (!has("memory_lantern") && !f.crafted_awaken_lantern) {
            return hint(
                "exp-name-light",
                "보이지 않는 글자가 남아 있다.",
                "평범한 빛으로는 숨겨진 이름을 읽을 수 없다.",
                "수호자의 등불과 수정 진주를 조합해 기억의 등불을 만들자."
            );
        }

        return hint(
            "exp-name-wall",
            "지워진 이름을 되찾을 준비가 필요하다.",
            "석판 받침대와 기억의 등불을 함께 사용해 보자.",
            "이름 석판을 설치하고 기억의 등불로 깃털, 파도, 별의 흔적을 찾자."
        );
    }

    // Bell room
    if (here("bell_room") && !clue("bell_memory")) {
        if (!f.bellDrained) {
            return hint(
                "exp-bell-drain",
                "물에 잠긴 바닥 아래에 무언가 있다.",
                "청동 수문 장치의 톱니바퀴를 살펴보자.",
                "연결된 톱니바퀴를 조작해 방 안의 물을 빼자."
            );
        }

        if (!has("bell_clapper") && !f.bellRung) {
            return hint(
                "exp-bell-clapper",
                "종의 울림을 만드는 부품을 확인하자.",
                "물이 빠지면서 석조 상자가 드러났다.",
                "상자를 조사하고 종에 필요한 부품을 복원하자."
            );
        }

        return hint(
            "exp-bell-ring",
            "오래된 종이 다시 울릴 준비를 하고 있다.",
            "종의 내부와 연결된 밧줄을 확인하자.",
            "종의 부품을 설치한 뒤 밧줄을 당겨 기억을 되찾자."
        );
    }

    return null;
}