const {
    app,
    BrowserWindow,
    Menu,
    session
} = require("electron");

const path = require("node:path");
const { pathToFileURL } = require("node:url");

let mainWindow = null;

const entryFile = path.join(
    __dirname,
    "..",
    "index.html"
);

const entryURL = pathToFileURL(entryFile).href;

app.setName("The Forgotten Island");

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 640,
        minHeight: 480,

        title: "The Forgotten Island",

        backgroundColor: "#081510",

        show: false,
        autoHideMenuBar: true,

        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            webSecurity: true,
            devTools: false,
            backgroundThrottling: true
        }
    });

    Menu.setApplicationMenu(null);

    mainWindow.webContents.setWindowOpenHandler(
        () => ({ action: "deny" })
    );

    mainWindow.webContents.on(
        "will-navigate",
        (event, url) => {
            if (url !== entryURL) {
                event.preventDefault();
            }
        }
    );

    mainWindow.webContents.on(
        "before-input-event",
        (event, input) => {
            if (input.type !== "keyDown") return;

            if (input.key === "F11") {
                event.preventDefault();

                mainWindow.setFullScreen(
                    !mainWindow.isFullScreen()
                );
            }

            if (
                input.key === "F12" ||
                (
                    input.control &&
                    input.shift &&
                    ["I","J","C"].includes(
                        input.key.toUpperCase()
                    )
                )
            ) {
                event.preventDefault();
            }
        }
    );

    mainWindow.once("ready-to-show", () => {
        mainWindow.show();
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
    });

    mainWindow.loadFile(entryFile).catch(error => {
        console.error(error);
        app.exit(1);
    });
}

const singleInstance = app.requestSingleInstanceLock();

if (!singleInstance) {
    app.quit();
} else {
    app.on("second-instance", () => {
        if (!mainWindow) return;

        if (mainWindow.isMinimized()) {
            mainWindow.restore();
        }

        mainWindow.focus();
    });

    app.whenReady().then(() => {
        session.defaultSession.webRequest.onBeforeRequest(
            {
                urls: [
                    "http://*/*",
                    "https://*/*"
                ]
            },
            (details, callback) => {
                callback({ cancel: true });
            }
        );

        session.defaultSession.setPermissionRequestHandler(
            (contents, permission, callback) => {
                callback(false);
            }
        );

        createWindow();

        app.on("activate", () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                createWindow();
            }
        });
    });

    app.on("window-all-closed", () => {
        app.quit();
    });
}