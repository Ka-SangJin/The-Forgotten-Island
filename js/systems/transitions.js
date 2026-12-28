export const transitionProfiles = Object.freeze({
    move: Object.freeze({out:350,in:450}),
    inspect: Object.freeze({out:170,in:230}),
    dayNight: Object.freeze({out:500,in:700}),
    tide: Object.freeze({out:400,in:500}),
    start: Object.freeze({out:400,in:600}),
    title: Object.freeze({out:350,in:450}),
    puzzle: Object.freeze({out:250,in:350}),
    ending: Object.freeze({out:650,in:850})
});

export function getTransitionProfile(
    type="move",
    reducedMotion=false
) {
    if (reducedMotion) {
        return {out:0,in:0};
    }

    return transitionProfiles[type] ??
        transitionProfiles.move;
}

export function prefersReducedMotion() {
    return globalThis.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
    )?.matches === true;
}

export function wait(ms) {
    if (ms<=0) return Promise.resolve();

    return new Promise(resolve=>{
        setTimeout(resolve,ms);
    });
}

const imageCache = new Map();

export function preloadImage(
    url,
    timeout=1800
) {
    if (!url || typeof Image==="undefined") {
        return Promise.resolve(false);
    }

    if (imageCache.has(url)) {
        return imageCache.get(url);
    }

    const pending = new Promise(resolve=>{
        const image = new Image();

        let finished = false;
        let timer;

        function finish(success) {
            if (finished) return;

            finished = true;

            clearTimeout(timer);

            image.onload = null;
            image.onerror = null;

            resolve(success);
        }

        timer = setTimeout(
            ()=>finish(false),
            timeout
        );

        image.onload = ()=>{
            if (typeof image.decode==="function") {
                image.decode().then(
                    ()=>finish(true),
                    ()=>finish(false)
                );
            } else {
                finish(true);
            }
        };

        image.onerror = ()=>finish(false);

        image.src = url;

        if (image.complete && image.naturalWidth>0) {
            image.onload();
        }
    });

    imageCache.set(url,pending);

    pending.then(success=>{
        if (!success) {
            imageCache.delete(url);
        }
    });

    return pending;
}

export async function preloadImages(urls) {
    const unique = [...new Set(
        urls.filter(Boolean)
    )];

    return Promise.all(
        unique.map(url=>preloadImage(url))
    );
}

export async function animateOpacity(
    element,
    from,
    to,
    duration
) {
    if (!element) return;

    element.style.opacity = String(from);

    if (
        duration<=0 ||
        typeof element.animate!=="function"
    ) {
        element.style.opacity = String(to);
        return;
    }

    const animation = element.animate(
        [
            {opacity:from},
            {opacity:to}
        ],
        {
            duration,
            easing:"cubic-bezier(.4,0,.2,1)",
            fill:"forwards"
        }
    );

    try {
        await animation.finished;
    } catch {}

    element.style.opacity = String(to);

    animation.cancel();
}

let screenBusy = false;

export function isScreenTransitioning() {
    return screenBusy;
}

export async function transitionScreen(
    action,
    type="start"
) {
    if (screenBusy) return false;

    screenBusy = true;

    const profile = getTransitionProfile(
        type,
        prefersReducedMotion()
    );

    const overlay = document.createElement("div");

    overlay.className = "cinematic-screen-overlay";
    overlay.setAttribute("aria-hidden","true");

    document.body.append(overlay);

    document.documentElement.classList.add(
        "cinematic-transitioning"
    );

    try {
        await animateOpacity(
            overlay,0,1,profile.out
        );

        await action();

        await animateOpacity(
            overlay,1,0,profile.in
        );

        return true;

    } finally {
        overlay.remove();

        document.documentElement.classList.remove(
            "cinematic-transitioning"
        );

        screenBusy = false;
    }
}