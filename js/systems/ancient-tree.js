export const TREE_PUZZLE_ID = "ancient_tree_seal";

export const symbols = Object.freeze([
    "씨앗", "뿌리", "잎", "꽃"
]);

export const solution = Object.freeze([1, 2, 3]);

export function validSeals(values) {
    return Array.isArray(values) &&
        values.length === 3 &&
        [0,1,2].every(i =>
            Number.isInteger(values[i]) &&
            values[i] >= 0 &&
            values[i] < 4
        );
}

export function getSeals(s) {
    return validSeals(s.flags.ancientTreeSeals)
        ? [...s.flags.ancientTreeSeals]
        : [0,0,0];
}

export function isAligned(values) {
    return validSeals(values) &&
        solution.every((v,i) => values[i] === v);
}

export function installSeed(s) {
    if (
        s.currentScene !== "ancient_tree" ||
        !s.flags.windTowerSolved ||
        s.flags.ancientTreeSeedInstalled ||
        s.flags.ancientTreeOpened ||
        s.selectedItem !== "golden_seed" ||
        !s.inventory.includes("golden_seed")
    ) return false;

    s.flags.ancientTreeSeedInstalled = true;

    s.inventory = s.inventory.filter(
        id => id !== "golden_seed"
    );

    s.selectedItem = null;

    return true;
}

export function canOperate(s) {
    return s.currentScene === "ancient_tree" &&
        s.flags.windTowerSolved === true &&
        s.flags.ancientTreeSeedInstalled === true &&
        !s.flags.ancientTreeOpened;
}

export function turnSeal(s,index) {
    if (
        !canOperate(s) ||
        !Number.isInteger(index) ||
        index < 0 ||
        index > 2
    ) return false;

    const values = getSeals(s);

    values[index] = (values[index] + 1) % 4;

    s.flags.ancientTreeSeals = values;

    return true;
}

export function resetSeals(s) {
    if (!canOperate(s)) return false;

    s.flags.ancientTreeSeals = [0,0,0];

    return true;
}

export function openTree(s) {
    if (
        !canOperate(s) ||
        !isAligned(getSeals(s))
    ) return false;

    s.flags.ancientTreeOpened = true;

    if (!s.solvedPuzzles.includes(TREE_PUZZLE_ID)) {
        s.solvedPuzzles.push(TREE_PUZZLE_ID);
    }

    return true;
}

export function getAncientTreeHint(s) {
    const hint = (id,...steps) => ({id,steps});

    if (
        s.currentScene === "wind_tower" &&
        s.flags.windTowerSolved &&
        !s.flags.ancientTreeOpened &&
        (
            s.inventory.includes("lost_bronze_gear") ||
            s.flags.collected_collect_lost_bronze_gear
        )
    ) {
        return hint(
            "exp-tree-path",
            "바람의 탑 너머로 숲길이 이어진다.",
            "탑의 새로운 출구를 살펴보자.",
            "고대 나무로 이동하자."
        );
    }

    if (s.currentScene === "ancient_tree") {
        if (s.flags.ancientTreeOpened) {
            return hint(
                "exp-tree-open",
                "나무의 봉인이 해제되었다.",
                "뿌리 사이의 문이 열려 있다.",
                "나무 내부로 들어가자."
            );
        }

        if (!s.discoveredClues.includes("ancient_tree_record")) {
            return hint(
                "exp-tree-record",
                "오래된 나무에는 생명의 순서가 기록되어 있다.",
                "나무 왼쪽의 석판을 조사하자.",
                "고대 나무의 기록을 읽자."
            );
        }

        if (!s.flags.ancientTreeSeedInstalled) {
            return hint(
                "exp-tree-seed",
                "나무 앞 장치에는 생명의 씨앗이 필요하다.",
                "온실에서 얻은 황금 씨앗을 사용하자.",
                "황금 씨앗을 선택하고 봉인 장치를 조사하자."
            );
        }

        return hint(
            "exp-tree-seals",
            "씨앗에서 시작되는 생명의 순서를 생각하자.",
            "땅속에서 시작하여 하늘로 자라난다.",
            "왼쪽부터 뿌리, 잎, 꽃으로 맞추자."
        );
    }

    if (s.currentScene === "ancient_tree_interior") {
        return hint(
            "exp-tree-interior",
            "나무 안에는 섬의 오래된 기억이 남아 있다.",
            "내부의 석판을 읽어 보자.",
            "기록을 읽고 오른쪽 통로로 이동하자."
        );
    }

    return null;
}