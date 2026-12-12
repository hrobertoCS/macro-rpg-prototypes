import {View, Text, TextInput, Button, StyleSheet} from "react-native";
import {useState} from "react";
import { useRouter } from "expo-router";
import {useMacros} from "@/context/MacroContext";
import { useCharacter } from "@/context/CharacterContext";
import { validateMacros, validateName, NAME_MAX_LENGTH } from "@/database/validation";
import { parseMacroInput } from "@/utils/numbers";
import {SafeAreaView} from 'react-native-safe-area-context';

export default function CreateCharacter() {

    // Set initial macro targets
    const {setTargets} = useMacros();
    const {createCharacter} = useCharacter();
    const router =useRouter();

    const [name, setName] = useState("");
    const [calories, setCalories] = useState("");
    const [protein, setProtein] = useState("");
    const [carbs, setCarbs] = useState("");
    const [fat, setFat] = useState("");
    const [error, setError] = useState("");


    // Convert string inputs into numbers rounded to one decimal place
    async function handleCreate() {
        const targets = {
            calories: parseMacroInput(calories),
            protein: parseMacroInput(protein),
            carbs: parseMacroInput(carbs),
            fat: parseMacroInput(fat),
        };
    

        // input validation
        // Errors are shown on screen so the user knows what to fix
        const nameCheck = validateName(name);
        if (!nameCheck.valid) {
            setError(nameCheck.error);
            return;
        }

        const targetsCheck = validateMacros(targets);
        if (!targetsCheck.valid) {
            setError(targetsCheck.error);
            return;
        }

        const allAboveZero = Object.values(targets).every(value => value > 0);
        if (!allAboveZero) {
            setError("Each target must be more than 0.");
            return;
        }

        try {
            await createCharacter(name.trim(), targets);
            setError("");
            router.replace("/")
        } catch {
            setError("Couldn't save your character. Please try again.");
        }
    }

    return (
        <SafeAreaView style = {styles.container} edges = {['top', 'left', 'right']}>
            <Text style = {styles.title}>Create New Character</Text>

            <TextInput 
                autoComplete="off"
                importantForAutofill="no"
                style = {styles.input}
                placeholder="Character Name"
                maxLength={NAME_MAX_LENGTH}
                value={name}
                onChangeText={setName} />
            <TextInput
                style = {styles.input}
                placeholder="Target Calories"
                keyboardType="decimal-pad"
                value={calories}
                onChangeText={setCalories} />
            <TextInput
                style = {styles.input}
                placeholder="Target Protein (g)"
                keyboardType="decimal-pad"
                value={protein}
                onChangeText={setProtein} />
            <TextInput
                style = {styles.input}
                placeholder="Target Carbs (g)"
                keyboardType="decimal-pad"
                value={carbs}
                onChangeText={setCarbs} />
            <TextInput
                style = {styles.input}
                placeholder="Target Fat (g)"
                keyboardType="decimal-pad"
                value={fat}
                onChangeText={setFat} />

            <Button title= "Create Character" onPress= {handleCreate}/>

            {error !== "" && <Text style = {styles.error}>{error}</Text>}

            
        </SafeAreaView>
    );
}

const styles = StyleSheet.create ({
    container: {
        flex: 1,
        padding: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: "#929090ff",
        borderRadius: 6,
        padding: 10,
        marginBottom: 12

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