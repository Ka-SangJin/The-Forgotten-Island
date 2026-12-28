import {
    recipes
} from "../data/recipes.js";

import {
    items
} from "../data/items.js";

export function findRecipe(a, b) {
    return recipes.find(
        recipe =>
            a !== b &&
            recipe.parts.includes(a) &&
            recipe.parts.includes(b)
    );
}

export function craft(state, a, b) {
    const recipe = findRecipe(a, b);

    if (
        !recipe ||
        !items[recipe.result] ||
        state.flags["crafted_" + recipe.id] ||
        state.inventory.includes(recipe.result) ||

        !recipe.parts.every(
            id =>
                items[id] &&
                state.inventory.includes(id)
        )
    ) {
        return null;
    }

    const next = state.inventory.filter(
        id => !recipe.consume.includes(id)
    );

    next.push(recipe.result);

    state.inventory.splice(
        0,
        state.inventory.length,
        ...next
    );

    state.selectedItem = recipe.result;

    state.flags["crafted_" + recipe.id] = true;

    return recipe.result;
}
