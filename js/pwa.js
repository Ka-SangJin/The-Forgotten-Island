export async function registerPWA() {
    if (
        typeof window === "undefined" ||
        !("serviceWorker" in navigator) ||
        !["http:", "https:"].includes(location.protocol)
    ) {
        return null;
    }

    try {
        const registration =
            await navigator.serviceWorker.register(
                "./sw.js"
            );

        registration.addEventListener(
            "updatefound", () => {
                const worker = registration.installing;

                if (!worker) return;

                worker.addEventListener(
                    "statechange", () => {
                        if (
                            worker.state === "installed" &&
                            navigator.serviceWorker.controller
                        ) {
                            console.info(
                                "Game update ready. Close all game tabs and reopen."
                            );
                        }
                    }
                );
            }
        );

        return registration;
    } catch (error) {
        console.warn(
            "Offline cache unavailable:",
            error
        );

        return null;
    }
}

registerPWA();