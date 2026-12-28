export function pour([a, b], i) {
    const ab = Math.min(a, 3 - b);
    const ba = Math.min(b, 5 - a);

    return [
        [5, b],
        [a, 3],
        [0, b],
        [a, 0],
        [a - ab, b + ab],
        [a + ba, b - ba]
    ][i] ?? [a, b];
}
