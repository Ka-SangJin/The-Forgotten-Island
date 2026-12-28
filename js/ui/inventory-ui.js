import { gameState as craftState } from "../core/state.js";
import { craft, findRecipe } from "../systems/crafting.js";
import {
    getInventory,
    getItem,
    getSelectedItem,
    toggleItemSelection
} from "../systems/inventory.js";

const inventorySlots =
    document.getElementById("inventory-slots");

const selectedItemName =
    document.getElementById("selected-item-name");

const inspectItemButton =
    document.getElementById("inspect-item-button");

const detailModal =
    document.getElementById("item-detail-modal");

const detailImage =
    document.getElementById("item-detail-image");

const detailName =
    document.getElementById("item-detail-name");

const detailDescription =
    document.getElementById("item-detail-description");

const MINIMUM_SLOTS = 8;

function createItemIcon(item) {
    const icon = document.createElement("span");

    icon.className = "item-icon";
    icon.textContent = item.icon ?? "◆";

    return icon;
}

function createItemVisual(item, detail = false) {
    if (!item.image) {
        return createItemIcon(item);
    }

    const image = document.createElement("img");

    image.src = item.image;
    image.alt = item.name;
    image.draggable = false;

    image.className = detail
        ? "item-detail-visual"
        : "inventory-item-image";

    image.addEventListener("error", () => {
        image.replaceWith(
            createItemIcon(item)
        );
    });

    return image;
}

function updateSelection() {
    const selected = getSelectedItem();

    const slots =
        inventorySlots.querySelectorAll(
            ".inventory-slot"
        );

    for (const slot of slots) {
        const isSelected =
            Boolean(selected) &&
            slot.dataset.itemId === selected.id;

        slot.classList.toggle(
            "selected",
            isSelected
        );

        if (slot.dataset.itemId) {
            slot.setAttribute(
                "aria-pressed",
                String(isSelected)
            );
        }
    }

    selectedItemName.textContent = selected
        ? selected.name
        : "선택된 아이템 없음";

    inspectItemButton.disabled = !selected;
}

export function renderInventory() {
    const inventory = getInventory();

    const previousScroll = inventorySlots.scrollLeft;

    inventorySlots.replaceChildren();

    const slotCount = Math.max(
        MINIMUM_SLOTS,
        inventory.length
    );

    for (let i = 0; i < slotCount; i++) {
        const itemId = inventory[i];

        const slot = document.createElement("button");

        slot.type = "button";

        slot.className = "inventory-slot";
        slot.dataset.index = i;

        const item = itemId
            ? getItem(itemId)
            : null;

        if (!item) {
            slot.disabled = true;

            slot.setAttribute(
                "aria-label",
                "빈 인벤토리 칸"
            );

            inventorySlots.appendChild(slot);

            continue;
        }

        slot.classList.add("occupied");

        slot.dataset.itemId = itemId;

        slot.title = item.name;

        slot.setAttribute(
            "aria-label",
            item.name
        );

        slot.appendChild(
            createItemVisual(item)
        );

        slot.addEventListener("click", event => {
            if (event.detail > 1) {
                return;
            }

            toggleItemSelection(itemId);

            updateSelection();
        });

        slot.addEventListener("dblclick", () => {
            openItemDetail(itemId);
        });

        inventorySlots.appendChild(slot);
    }

    updateSelection();

    inventorySlots.scrollLeft = previousScroll;
}

export function openItemDetail(itemId) {
    const item = getItem(itemId);

    if (!item) {
        return;
    }

    detailImage.replaceChildren();

    detailImage.appendChild(
        createItemVisual(item, true)
    );

    detailName.textContent = item.name;

    detailDescription.textContent =
        item.description;

    showCraftOptions(item);

    detailModal.hidden = false;
}

export function openSelectedItemDetail() {
    const item = getSelectedItem();

    if (item) {
        openItemDetail(item.id);
    }
}

export function closeItemDetail() {
    detailModal.hidden = true;
}

export function isItemDetailOpen() {
    return !detailModal.hidden;
}

function showCraftOptions(item) {
    document.getElementById(
        "craft-options"
    )?.remove();

    if (
        !item.combinable ||
        !craftState.inventory.includes(item.id)
    ) {
        return;
    }

    const box =
        document.createElement("div");

    box.id = "craft-options";

    box.style.cssText = [
        "padding:12px",
        "line-height:1.6",
        "color:#ead5a2",
        "text-align:center",
        "border-top:1px solid #9d875855",
        "margin-top:12px"
    ].join(";");

    detailDescription.after(box);

    const note =
        document.createElement("div");

    note.setAttribute(
        "aria-live",
        "polite"
    );

    note.textContent =
        "함께 사용할 재료를 선택하세요.";

    box.append(note);

    const choices =
        craftState.inventory.filter(
            id =>
                id !== item.id &&
                getItem(id)?.combinable
        );

    if (!choices.length) {
        note.textContent =
            "아직 함께 사용할 재료가 없다.";
    }

    const confirmButton =
        document.createElement("button");

    function makeButton(button, label) {
        button.type = "button";

        button.textContent = label;

        button.style.cssText = [
            "display:inline-block",
            "min-height:44px",
            "padding:8px 12px",
            "margin:5px",
            "background:#163f43",
            "color:#ffe1a4",
            "border:1px solid #a48b60",
            "border-radius:6px",
            "cursor:pointer"
        ].join(";");

        box.append(button);
    }

    for (const id of choices) {
        const button =
            document.createElement("button");

        makeButton(
            button,
            getItem(id).name
        );

        button.onclick = () => {
            confirmButton.remove();

            const recipe = findRecipe(
                item.id,
                id
            );

            if (!recipe) {
                note.textContent =
                    "두 물건은 맞지 않는다.";

                return;
            }

            note.textContent = recipe.note;

            makeButton(
                confirmButton,
                recipe.action
            );

            confirmButton.onclick = () => {
                const result = craft(
                    craftState,
                    item.id,
                    id
                );

                if (!result) {
                    note.textContent =
                        "재료 또는 조합 기록을 확인하세요.";

                    return;
                }

                renderInventory();

                openItemDetail(result);

                document.dispatchEvent(
                    new Event("island:crafted")
                );
            };
        };
    }
}
