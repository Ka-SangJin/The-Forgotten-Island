const CACHE_NAME = "forgotten-island-20261228165458";

const RESOURCES = ["./","./assets/backgrounds/ancient-tree/ancient_tree.webp","./assets/backgrounds/ancient-tree/ancient_tree_interior.webp","./assets/backgrounds/ancient-tree/ancient_tree_open.webp","./assets/backgrounds/ancient-tree/ancient_tree_seal_detail.webp","./assets/backgrounds/beach/beach_01.webp","./assets/backgrounds/beach/beach_01_night.webp","./assets/backgrounds/beach/beach_02.webp","./assets/backgrounds/beach/beach_02_night.webp","./assets/backgrounds/beach/beach_03.webp","./assets/backgrounds/beach/stairs_high.webp","./assets/backgrounds/beach/stairs_low.webp","./assets/backgrounds/beach/wreck_closed.webp","./assets/backgrounds/beach/wreck_opened.webp","./assets/backgrounds/cave/cave_01.webp","./assets/backgrounds/cave/cave_02.webp","./assets/backgrounds/cave/cave_02_bloom.webp","./assets/backgrounds/cave/cave_03.webp","./assets/backgrounds/cave/crystal_flower_detail.webp","./assets/backgrounds/cloud-altar/cloud_altar.webp","./assets/backgrounds/cloud-altar/cloud_altar_activated.webp","./assets/backgrounds/floodgate/floodgate_control_detail.webp","./assets/backgrounds/floodgate/forgotten_floodgate.webp","./assets/backgrounds/floodgate/forgotten_floodgate_open.webp","./assets/backgrounds/forest/forest_01.webp","./assets/backgrounds/forest/forest_01_night.webp","./assets/backgrounds/forest/forest_03.webp","./assets/backgrounds/forest/forest_gate_closed.webp","./assets/backgrounds/forest/forest_gate_opened.webp","./assets/backgrounds/forest/gate_socket_empty.webp","./assets/backgrounds/forest/gate_socket_inserted.webp","./assets/backgrounds/forest/pillar_detail.webp","./assets/backgrounds/forest/water.webp","./assets/backgrounds/forgotten-home/forgotten_home.webp","./assets/backgrounds/garden/garden_01.webp","./assets/backgrounds/garden/garden_02.webp","./assets/backgrounds/garden/garden_02_night.webp","./assets/backgrounds/garden/seventh.webp","./assets/backgrounds/greenhouse/greenhouse_bloomed.webp","./assets/backgrounds/greenhouse/greenhouse_interior.webp","./assets/backgrounds/greenhouse/greenhouse_irrigation_detail.webp","./assets/backgrounds/greenhouse/mist_greenhouse.webp","./assets/backgrounds/greenhouse/mist_greenhouse_bloom.webp","./assets/backgrounds/last-shore/last_shore.webp","./assets/backgrounds/lighthouse/lighthouse_01.webp","./assets/backgrounds/lighthouse/lighthouse_02.webp","./assets/backgrounds/lighthouse/lighthouse_03.webp","./assets/backgrounds/lighthouse/lighthouse_03_night.webp","./assets/backgrounds/lighthouse/observatory.webp","./assets/backgrounds/memory-archive/memory_archive.webp","./assets/backgrounds/memory-bridge/memory_bridge.webp","./assets/backgrounds/memory-bridge/memory_bridge_open.webp","./assets/backgrounds/memory-bridge/memory_bridge_seal_detail.webp","./assets/backgrounds/moon-clock/moonlit_clock_chamber.webp","./assets/backgrounds/moon-clock/moonlit_clock_chamber_activated.webp","./assets/backgrounds/moon-clock/moonlit_clock_detail.webp","./assets/backgrounds/pier/boat_07.webp","./assets/backgrounds/pier/pier_01.webp","./assets/backgrounds/pier/pier_01_night.webp","./assets/backgrounds/rain-garden/rain_garden.webp","./assets/backgrounds/rain-garden/rain_garden_water_detail.webp","./assets/backgrounds/secret-passage/secret_passage.webp","./assets/backgrounds/starlight/starlight_altar_detail.webp","./assets/backgrounds/starlight/starlight_sanctuary.webp","./assets/backgrounds/starlight/starlight_sanctuary_activated.webp","./assets/backgrounds/sunken-temple/sunken_01.webp","./assets/backgrounds/sunken-temple/sunken_02.webp","./assets/backgrounds/sunken-temple/sunken_core.webp","./assets/backgrounds/temple/drained_bell.png","./assets/backgrounds/temple/guardian_detail.webp","./assets/backgrounds/temple/guardian_memory_locked.png","./assets/backgrounds/temple/guardian_memory_open.png","./assets/backgrounds/temple/keeper_desk.png","./assets/backgrounds/temple/keeper_room.png","./assets/backgrounds/temple/memory_hall.png","./assets/backgrounds/temple/memory_hall_awakened.png","./assets/backgrounds/temple/memory_stairs.png","./assets/backgrounds/temple/submerged_bell.png","./assets/backgrounds/temple/temple_01.webp","./assets/backgrounds/temple/temple_01_night.webp","./assets/backgrounds/temple/wall_of_names.png","./assets/backgrounds/title/title_background.webp","./assets/backgrounds/title/title_main.webp","./assets/backgrounds/valley/mist_01.webp","./assets/backgrounds/valley/mist_bridge_broken.webp","./assets/backgrounds/valley/mist_bridge_restored.webp","./assets/backgrounds/valley/mist_overlook.webp","./assets/backgrounds/valley/valley_observatory.webp","./assets/backgrounds/valley/valley_observatory_activated.webp","./assets/backgrounds/valley/valley_observatory_detail.webp","./assets/backgrounds/valley/valley_observatory_night.webp","./assets/backgrounds/village/village_01.webp","./assets/backgrounds/village/village_02.webp","./assets/backgrounds/village/village_02_night.webp","./assets/backgrounds/village/village_archive.webp","./assets/backgrounds/village/village_desk_detail.webp","./assets/backgrounds/village/village_house.webp","./assets/backgrounds/village/workshop.webp","./assets/backgrounds/waterfall/waterfall_chest_detail.webp","./assets/backgrounds/waterfall/waterfall_chest_open.webp","./assets/backgrounds/waterfall/waterfall_hideout.webp","./assets/backgrounds/wind-tower/wind_tower.webp","./assets/backgrounds/wind-tower/wind_tower_mechanism_detail.webp","./assets/endings/credits_background.webp","./assets/endings/ending_map.webp","./assets/endings/ending_release.webp","./assets/endings/ending_return.webp","./assets/endings/ending_stay.webp","./assets/icons/icon-192.png","./assets/icons/icon-512.png","./assets/items/astrolabe_disc.webp","./assets/items/astronomical_disc.webp","./assets/items/bell_clapper.png","./assets/items/brass_heron.webp","./assets/items/crowbar.webp","./assets/items/crystal_pearl.webp","./assets/items/glass_seed.webp","./assets/items/golden_seed.webp","./assets/items/golden_seed_alt.webp","./assets/items/keeper_key.png","./assets/items/keeper_lantern.png","./assets/items/lost_bronze_gear.webp","./assets/items/lunar_sigil.webp","./assets/items/memory_lantern.png","./assets/items/name_tablet.png","./assets/items/photo_paper.webp","./assets/items/pier_key.webp","./assets/items/relic_high_tide.webp","./assets/items/relic_low_tide.webp","./assets/items/relic_moon.webp","./assets/items/relic_sun.webp","./assets/items/solar_sigil.webp","./assets/items/star_plate.webp","./assets/items/star_print.webp","./assets/items/stellar_sigil.webp","./assets/items/stone_disc.webp","./css/balance-puzzle.css","./css/environment.css","./css/game.css","./css/inventory.css","./css/items.css","./css/light-puzzle.css","./css/main.css","./css/mobile.css","./css/notebook.css","./css/release.css","./css/relics.css","./css/symbol-puzzle.css","./index.html","./js/core/developer.js","./js/core/engine.js","./js/core/state.js","./js/data/altar-content.js","./js/data/altars.js","./js/data/ancient-tree-content.js","./js/data/balance-puzzles.js","./js/data/bell-room.js","./js/data/bloom.js","./js/data/cave-content.js","./js/data/cloud-waterfall-content.js","./js/data/clues.js","./js/data/final-content.js","./js/data/finale-expansion.js","./js/data/floodgate-content.js","./js/data/garden-content.js","./js/data/guardian-memory.js","./js/data/inspections.js","./js/data/island-endings.js","./js/data/items.js","./js/data/keeper-room.js","./js/data/lanterns.js","./js/data/lighthouse-content.js","./js/data/light-puzzles.js","./js/data/memory-bridge-content.js","./js/data/memory-hall.js","./js/data/moon-clock-content.js","./js/data/name-wall.js","./js/data/observatory-content.js","./js/data/pier-content.js","./js/data/puzzles.js","./js/data/rain-garden-content.js","./js/data/recipes.js","./js/data/relics.js","./js/data/scenes.js","./js/data/seventh.js","./js/data/starlight-content.js","./js/data/stars.js","./js/data/sunken-content.js","./js/data/symbol-puzzles.js","./js/data/valley-content.js","./js/data/village-content.js","./js/data/wind-tower-content.js","./js/main.js","./js/pwa.js","./js/systems/altar.js","./js/systems/ancient-tree.js","./js/systems/audio.js","./js/systems/audio-integration.js","./js/systems/audio-preferences.js","./js/systems/balance-puzzle.js","./js/systems/bell-room.js","./js/systems/bloom.js","./js/systems/cloud-waterfall.js","./js/systems/clues.js","./js/systems/compass.js","./js/systems/conditions.js","./js/systems/crafting.js","./js/systems/ending-collection.js","./js/systems/environment.js","./js/systems/expansion-hints.js","./js/systems/expansion-map.js","./js/systems/finale-rule.js","./js/systems/floodgate.js","./js/systems/greenhouse.js","./js/systems/guardian-memory.js","./js/systems/hints.js","./js/systems/inspection.js","./js/systems/inventory.js","./js/systems/island-map.js","./js/systems/keeper-cabinet.js","./js/systems/lanterns.js","./js/systems/light-puzzle.js","./js/systems/memory-bridge.js","./js/systems/memory-hall.js","./js/systems/mist-bridge.js","./js/systems/moon-clock.js","./js/systems/music.js","./js/systems/name-wall.js","./js/systems/observatory.js","./js/systems/pier.js","./js/systems/puzzle.js","./js/systems/rain-garden.js","./js/systems/save.js","./js/systems/scene.js","./js/systems/seventh.js","./js/systems/starlight.js","./js/systems/stars.js","./js/systems/symbol-puzzle.js","./js/systems/transitions.js","./js/systems/water.js","./js/systems/wind-tower.js","./js/systems/workshop.js","./js/ui/ancient-tree.js","./js/ui/audio-settings.js","./js/ui/balance-puzzle-ui.js","./js/ui/bell-room.js","./js/ui/cloud-waterfall.js","./js/ui/compass.js","./js/ui/detailed-map.js","./js/ui/environment-ui.js","./js/ui/floodgate.js","./js/ui/greenhouse.js","./js/ui/guardian-memory.js","./js/ui/hint-ui.js","./js/ui/inventory-ui.js","./js/ui/island-finale.js","./js/ui/island-map-ui.js","./js/ui/lanterns.js","./js/ui/light-puzzle-ui.js","./js/ui/memory-bridge.js","./js/ui/memory-hall.js","./js/ui/mobile-layout.js","./js/ui/mobile-touch.js","./js/ui/moon-clock.js","./js/ui/name-wall.js","./js/ui/notebook-ui.js","./js/ui/observatory.js","./js/ui/rain-garden.js","./js/ui/relic-ui.js","./js/ui/renderer.js","./js/ui/starlight.js","./js/ui/stars.js","./js/ui/symbol-puzzle-ui.js","./js/ui/title-ui.js","./js/ui/water.js","./js/ui/wind-tower.js","./js/ui/workshop.js","./manifest.webmanifest"];

const resourceURLs = new Set(
    RESOURCES.map(
        path => new URL(
            path,
            self.registration.scope
        ).href
    )
);

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);

        try {
            for (
                let i = 0;
                i < RESOURCES.length;
                i += 8
            ) {
                await cache.addAll(
                    RESOURCES.slice(i, i + 8)
                );
            }
        } catch (error) {
            await caches.delete(CACHE_NAME);
            throw error;
        }
    })());
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();

        await Promise.all(
            keys.filter(
                key =>
                    key.startsWith("forgotten-island-") &&
                    key !== CACHE_NAME
            ).map(key => caches.delete(key))
        );

        await self.clients.claim();
    })());
});

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    if (request.mode === "navigate") {
        event.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);

            return (
                await cache.match("./index.html")
            ) || fetch(request);
        })());

        return;
    }

    if (!resourceURLs.has(url.href)) {
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);

        return (
            await cache.match(request)
        ) || fetch(request);
    })());
});