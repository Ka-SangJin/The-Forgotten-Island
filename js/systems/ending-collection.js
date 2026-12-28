export const COLLECTION_KEY =
    "forgotten-island-endings-v1";

export const collectionEntries = Object.freeze([
    {
        id:"return",
        label:"ENDING I",
        title:"돌아온 해변",
        image:"./assets/endings/ending_return.webp"
    },
    {
        id:"stay",
        label:"ENDING II",
        title:"두 번째 등불",
        image:"./assets/endings/ending_stay.webp"
    },
    {
        id:"release",
        label:"TRUE ENDING",
        title:"잊히지 않는 섬",
        image:"./assets/endings/ending_release.webp"
    }
]);

export function normalizeCollection(value) {
    if (!Array.isArray(value)) return [];

    return collectionEntries
        .map(entry=>entry.id)
        .filter(id=>value.includes(id));
}

export function readCollection(storage) {
    try {
        const target = storage ?? globalThis.localStorage;

        return normalizeCollection(
            JSON.parse(
                target?.getItem(COLLECTION_KEY) ?? "[]"
            )
        );
    } catch {
        return [];
    }
}

export function unlockEnding(id,storage) {
    const collection = readCollection(storage);

    if (!collectionEntries.some(e=>e.id===id)) {
        return collection;
    }

    const next = normalizeCollection([
        ...collection,id
    ]);

    try {
        const target = storage ?? globalThis.localStorage;

        target?.setItem(
            COLLECTION_KEY,
            JSON.stringify(next)
        );
    } catch {}

    return next;
}

export function getCollectionView(storage) {
    const unlocked = readCollection(storage);

    return collectionEntries.map(entry=>{
        const available = unlocked.includes(entry.id);

        return {
            id:entry.id,
            label:available?entry.label:"UNKNOWN",
            title:available?entry.title:"미발견 엔딩",
            image:available?entry.image:null,
            unlocked:available
        };
    });
}