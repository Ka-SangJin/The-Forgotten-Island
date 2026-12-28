export const BRIDGE_PUZZLE_ID = "mist_bridge_restore";

export function bridgeStatus(s) {
    if (s.currentScene !== "mist_bridge") {
        return "wrong_scene";
    }

    if (s.flags.mistBridgeRestored) {
        return "restored";
    }

    if (s.environment.timeOfDay !== "night") {
        return "need_moon";
    }

    if (s.environment.tide !== "low") {
        return "need_low_tide";
    }

    return "ready";
}

export function restoreMistBridge(s) {
    if (bridgeStatus(s) !== "ready") {
        return false;
    }

    s.flags.mistBridgeRestored = true;

    if (!s.solvedPuzzles.includes(BRIDGE_PUZZLE_ID)) {
        s.solvedPuzzles.push(BRIDGE_PUZZLE_ID);
    }

    return true;
}

export function handleMistBridge(engine, s) {
    if (restoreMistBridge(s)) {
        engine.render();

        return engine.showMessage(
            "달빛이 석조 장치에 스며든다. 계곡 깊은 곳에서 낮은 울림이 들리더니 끊어진 다리가 다시 이어졌다.",
            8000
        );
    }

    const status = bridgeStatus(s);

    if (status === "restored") {
        return engine.showMessage(
            "다리는 이미 복구되어 있다."
        );
    }

    if (status === "wrong_scene") {
        return false;
    }

    s.flags.mistBridgeInscriptionRead = true;

    const inscription =
        "돌에 새겨진 글귀. '태양이 잠들고 달이 깨어날 때, 물러난 물 아래 잠든 길이 돌아오리라.'";

    if (status === "need_moon") {
        return engine.showMessage(
            inscription + " 아직 장치는 반응하지 않는다.",
            9000
        );
    }

    return engine.showMessage(
        inscription + " 달빛은 닿았지만 물이 너무 높다.",
        9000
    );
}

export function getMistBridgeHint(s) {
    if (
        s.currentScene !== "mist_bridge" ||
        s.flags.mistBridgeRestored
    ) {
        return null;
    }

    const status = bridgeStatus(s);

    if (!s.flags.mistBridgeInscriptionRead) {
        return {
            id: "exp-bridge-inscription",
            title: "끊어진 다리",
            steps: [
                "다리 주변의 오래된 장치를 조사해 보자.",
                "석조 장치에 환경 변화와 관련된 글귀가 있다.",
                "다리 왼쪽의 석조 장치를 눌러 비문을 읽자."
            ]
        };
    }

    if (status === "need_moon") {
        return {
            id: "exp-bridge-moon",
            title: "잠든 태양",
            steps: [
                "비문에 등장하는 태양과 달을 생각해 보자.",
                "태양이 잠든다는 것은 밤을 의미한다.",
                "달의 유물을 사용할 수 있는 장치에서 밤으로 바꾸자."
            ]
        };
    }

    if (status === "need_low_tide") {
        return {
            id: "exp-bridge-tide",
            title: "물러나는 물",
            steps: [
                "달빛만으로는 충분하지 않다.",
                "비문은 물이 물러날 때를 가리킨다.",
                "조수 장치를 이용해 낮은 조수로 바꾸자."
            ]
        };
    }

    return {
        id: "exp-bridge-ready",
        title: "돌아오는 길",
        steps: [
            "비문의 조건이 모두 충족되었다.",
            "밤과 낮은 조수가 동시에 유지되고 있다.",
            "다리 옆의 석조 장치를 다시 작동시키자."
        ]
    };
}