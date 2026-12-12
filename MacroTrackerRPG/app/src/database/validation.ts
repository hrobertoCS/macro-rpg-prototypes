import {MacroTotals} from "@/nutrition/macroTypes";

// Limits for daily macros
const MACRO_LIMITs = {
    calories: 20000,
    protein: 2000,
    carbs: 2000,
    fat: 2000,
};

// Labels used in error messages shown to the user
const MACRO_LABELS = {
    calories: 'Calories',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
};

// Character name length limit
export const NAME_MAX_LENGTH = 12;

export type ValidationResult = 
    | {valid: true}
    | {valid: false; error: string};



// First Defense in Depth layer. Validate values' type and range
// Validation happens before reaching database
export function validateMacros(macros: MacroTotals): ValidationResult {
    

    for (const macro of ['calories', 'protein', 'carbs', 'fat'] as const) {
        const value = macros[macro];


        // Check ensures that value is a number and is not infinite
        if (typeof value !== 'number' || !Number.isFinite(value)) {
            return {valid: false, error: `${MACRO_LABELS[macro]} must be a number.` };
        }

        if (value < 0) {
            return { valid: false, error: `${MACRO_LABELS[macro]} can't be negative.`};
        }

        if (value > MACRO_LIMITs[macro]) {
            return {valid: false, error: `Daily ${MACRO_LABELS[macro].toLowerCase()} can't be more than ${MACRO_LIMITs[macro]}.`};
        }
    }

    return {valid: true};


}

// Validates character name before it reaches the database
// Name is trimmed first so spaces alone don't count as a name
export function validateName(name: string): ValidationResult {
    const trimmed = name.trim();

    if (trimmed.length === 0) {
        return {valid: false, error: 'Enter a name for your character.'};
    }

    if (trimmed.length > NAME_MAX_LENGTH) {
        return {valid: false, error: `Name can't be longer than ${NAME_MAX_LENGTH} characters.`};
    }

    return {valid: true};
}
