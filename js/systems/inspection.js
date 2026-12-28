
import { inspections } from "../data/inspections.js";

let currentInspection = null;

export function openInspection(inspectionId) {
    const inspection = inspections[inspectionId];

    if (!inspection) {
        console.error(
            "Inspection not found:",
            inspectionId
        );

        return false;
    }

    currentInspection = inspectionId;

    return true;
}

export function closeInspection() {
    currentInspection = null;
}

export function getCurrentInspection() {
    if (!currentInspection) {
        return null;
    }

    return inspections[currentInspection] ?? null;
}

export function isInspecting() {
    return currentInspection !== null;
}
