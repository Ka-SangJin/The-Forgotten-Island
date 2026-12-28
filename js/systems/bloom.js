
export function plantSeed(s) {
    if (
        s.currentScene !== "cave_02" ||
        s.flags.lakeBloomed
    ) {
        return false;
    }

    if (
        !s.inventory.includes("glass_seed") ||
        s.selectedItem !== "glass_seed"
    ) {
        return false;
    }

    if (
        s.environment.timeOfDay !== "day" ||
        s.environment.tide !== "high"
    ) {
        return false;
    }

    s.flags.lakeBloomed = true;

    if (!s.solvedPuzzles.includes("lake_bloom")) {
        s.solvedPuzzles.push("lake_bloom");
    }

    s.selectedItem = null;

    return true;
}

export function takePearl(s) {
    if (
        s.currentScene !== "cave_flower" ||
        !s.flags.lakeBloomed ||
        s.flags.pearlTaken ||
        s.inventory.includes("crystal_pearl")
    ) {
        return false;
    }

    s.inventory.push("crystal_pearl");

    s.flags.pearlTaken = true;

    return true;
}

export function handleLakeSeed(engine,s,id) {
    if (id === "take_bloom_pearl") {
        if (!takePearl(s)) {
            return engine.showMessage(
                "꽃잎에 진주의 잔상이 어른거린다."
            );
        }

        engine.render();

        return engine.showMessage(
            "수정 진주를 얻었다. 안에서 작은 배들이 움직인다.",
            7000
        );
    }

    if (s.flags.lakeBloomed) {
        return engine.move("cave_bloom");
    }

    if (plantSeed(s)) {
        engine.render();

        return engine.showMessage(
            "유리 씨앗을 통과한 빛이 물에 닿았다. 수면을 다시 살펴보자.",
            7000
        );
    }

    if (s.selectedItem !== "glass_seed") {
        return engine.showMessage(
            "물가에 새겨진 글귀. ‘일곱째 기둥의 씨앗에 햇살을 담아, 물이 가장 높을 때 비추어라.’",
            9000
        );
    }

    return engine.showMessage(
        s.environment.timeOfDay !== "day"
            ? "달빛은 씨앗을 통과하지 못한다. 햇빛이 필요하다."
            : "빛이 물에 닿지 않는다. 수위가 더 높아야 한다."
    );
}
