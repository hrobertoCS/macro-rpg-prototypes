import {View, Text, TextInput, Button, StyleSheet} from "react-native";
import { useState } from "react";
import {useRouter} from "expo-router";
import { useMacros } from "@/context/MacroContext";
import { useCharacter } from "@/context/CharacterContext";
import { getDate } from "@/utils/date";
import { saveOpenLog } from "@/database/db";
import { validateMacros } from "@/database/validation";
import { parseMacroInput, roundToTenth } from "@/utils/numbers";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LogMeal() {
    const {current, addMeal} = useMacros();
    const router = useRouter();

    const {characterId} = useCharacter();

    const [calories, setCalories] = useState("");
    const [protein, setProtein] = useState("");
    const [carbs, setCarbs] = useState("");
    const [fat, setFat] = useState("");
    const [error, setError] = useState("");


    // Adds meal 
    // Values are validated before being added to days total
    async function handleAdd() {
        const meal = {
            calories: parseMacroInput(calories),
            protein: parseMacroInput(protein),
            carbs: parseMacroInput(carbs),
            fat: parseMacroInput(fat),
        };

        // Errors are shown on screen so the user knows what to fix
        const mealCheck = validateMacros(meal);
        if (!mealCheck.valid) {
            setError(mealCheck.error);
            return;
        }

        const newTotals = {
            calories: roundToTenth(meal.calories + current.calories),
            protein: roundToTenth(meal.protein + current.protein),
            carbs: roundToTenth(meal.carbs + current.carbs),
            fat: roundToTenth(meal.fat + current.fat),
        };

        // Checks the day's total after adding this meal
        const totalsCheck = validateMacros(newTotals);
        if (!totalsCheck.valid) {
            setError(totalsCheck.error);
            return;
        }


         // saveOpenLog cannnot contain null for characterId
        if (characterId === null) {
            setError("Create a character before logging meals.");
            return;
        }

        const date = getDate();

        try {
            // Persists current meals logged
            await saveOpenLog(characterId, date, newTotals);
        } catch {
            setError("Couldn't save this meal. Please try again.");
            return;
        }

        // Update UI
        setError("");
        addMeal(meal);

        router.back()
    }

    return (
        <SafeAreaView style = {styles.container} edges={['top', 'left', 'right']}>
            <Text style={styles.title}>Log a Meal</Text>

            <TextInput
                style = {styles.input}
                placeholder="Calories"
                keyboardType="decimal-pad"
                value={calories}
                onChangeText={setCalories}/>
            <TextInput
                style = {styles.input}
                placeholder="Protein (g)"
                keyboardType="decimal-pad"
                value={protein}
                onChangeText={setProtein}/>
            <TextInput
                style = {styles.input}
                placeholder="Carbs (g)"
                keyboardType="decimal-pad"
                value={carbs}
                onChangeText={setCarbs}/>
            <TextInput
                style = {styles.input}
                placeholder="Fat (g)"
                keyboardType="decimal-pad"
                value={fat}
                onChangeText={setFat}/>

            <Button title= "Add Meal" onPress={handleAdd}/>

            {error !== "" && <Text style = {styles.error}>{error}</Text>}
        </SafeAreaView>
    );

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: "#c2bfbfff",
        borderRadius: 6,
        padding: 10,
        marginBottom: 12,
    },
    error: {
        color: "#e5484d",
        textAlign: "center",
        marginTop: 12,
    },
    title: {
        textAlign: 'center',
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 20,

    },
});