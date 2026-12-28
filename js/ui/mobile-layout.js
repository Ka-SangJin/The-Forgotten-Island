export function getLayoutMode(
    width,
    height,
    coarsePointer=false
) {
    const w = Math.max(1,Number(width)||1);
    const h = Math.max(1,Number(height)||1);

    const mobile =
        w<=768 ||
        (coarsePointer && Math.min(w,h)<=1024);

    const landscape = w>h;

    return {
        mobile,
        landscape,
        compact:mobile && h<=500,
        recommendLandscape:
            mobile && !landscape && w<=600
    };
}

export function getSceneSize(
    availableWidth,
    availableHeight=Infinity
) {
    const width = Math.max(
        0,
        Math.min(
            availableWidth,
            availableHeight*16/9
        )
    );

    return {
        width,
        height:width*9/16
    };
}

export function installMobileLayout() {
    if (typeof document==="undefined") return false;

    if (
        document.getElementById(
            "mobile-orientation-notice"
        )
    ) return false;

    const root = document.documentElement;
    const game = document.getElementById("game");
    const gameScreen =
        document.getElementById("game-screen");

    const notice = document.createElement("aside");

    notice.id = "mobile-orientation-notice";
    notice.hidden = true;

    const text = document.createElement("span");

    text.textContent =
        "가로 화면에서 더 넓게 탐험할 수 있습니다.";

    const close = document.createElement("button");

    close.type = "button";
    close.textContent = "닫기";

    close.setAttribute(
        "aria-label","가로 화면 안내 닫기"
    );

    let dismissed = false;
    let scheduled = false;

    notice.append(text,close);

    gameScreen.prepend(notice);

    function update() {
        const coarse =
            window.matchMedia?.(
                "(pointer: coarse)"
            )?.matches ?? false;

        const mode = getLayoutMode(
            window.innerWidth,
            window.innerHeight,
            coarse
        );

        root.classList.toggle(
            "mobile-layout",mode.mobile
        );

        root.classList.toggle(
            "landscape-layout",mode.landscape
        );

        root.classList.toggle(
            "compact-layout",mode.compact
        );

        notice.hidden =
            dismissed ||
            !mode.recommendLandscape ||
            gameScreen.hidden;

        const scene =
            document.getElementById("scene");

        const gameHeader =
            document.getElementById("game-header");

        if (mode.mobile) {
            if (gameHeader.parentNode!==gameScreen) {
                scene.before(gameHeader);
            }
        } else if (gameHeader.parentNode!==scene) {
            scene.prepend(gameHeader);
        }

        const audioButton =
            document.getElementById(
                "island-audio-button"
            );

        if (audioButton) {
            const header =
                document.querySelector(
                    "#game-header .header-buttons"
                );

            if (mode.mobile && header) {
                if (audioButton.parentNode!==header) {
                    header.append(audioButton);
                }
            } else if (
                audioButton.parentNode!==document.body
            ) {
                document.body.append(audioButton);
            }
        }
    }

    function scheduleUpdate() {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(()=>{
            scheduled = false;
            update();
        });
    }

    close.addEventListener("click",()=>{
        dismissed = true;
        notice.hidden = true;
    });

    window.addEventListener(
        "resize",scheduleUpdate,{passive:true}
    );

    window.addEventListener(
        "orientationchange",scheduleUpdate
    );

    window.visualViewport?.addEventListener(
        "resize",scheduleUpdate,{passive:true}
    );

    const observer = new MutationObserver(
        scheduleUpdate
    );

    observer.observe(gameScreen,{
        attributes:true,
        attributeFilter:["hidden"]
    });

    game.addEventListener("dragstart",event=>{
        if (event.target?.tagName==="IMG") {
            event.preventDefault();
        }
    });

    update();

    return true;
}