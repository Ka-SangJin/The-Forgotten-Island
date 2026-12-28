export function canChooseEnding(state) {
    return (
        state.currentScene === "sunken_core" &&

        state.flags.islandBalanceRestored === true &&

        state.solvedPuzzles.includes(
            "island_balance"
        )
    );
}
