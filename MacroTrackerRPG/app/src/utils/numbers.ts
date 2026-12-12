// Rounds a value to one decimal place (12.345 -> 12.3)
// Keeps totals clean since adding decimals can leave tiny leftovers (0.1 + 0.2 = 0.30000000000000004)
export function roundToTenth(value: number): number {
    return Math.round(value * 10) / 10;
}

// Converts text from a number field into a number
// Empty fields count as 0 and commas are accepted as decimal points (12,5 -> 12.5)
// Returns NaN for anything that isn't a number so validation can reject it
export function parseMacroInput(text: string): number {
    const cleaned = text.trim().replace(',', '.');

    if (cleaned === '') return 0;

    return roundToTenth(Number(cleaned));
}
