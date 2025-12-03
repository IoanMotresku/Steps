// app/(auth)/sign-up.tsx
import React, { useCallback, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, router } from "expo-router";
import CustomButton from "@/components/Buttons/CustomButton";
import InputField from "@/components/Forms/InputField";
import { images } from "@/constants";
import { register } from "@/scripts/auth";
import Screen from "@/components/layout/Screen"
import Toast from "react-native-toast-message";

// import { checkEmail } from "@/scripts/db"; // Eliminat pentru un flux mai simplu

// Validare simplificată pe client
async function validateForm(form: any): Promise<void> {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_-]{2,19}$/; // 3-20 caractere

  if (!form.name || !form.email || !form.password || !form.confirmPassword) {
    throw new Error(
      "Please fill in all required fields (Username, Email, Password, Confirm Password).",
    );
  }
  if (!usernameRegex.test(form.name)) {
    throw new Error(
      "Username must be 3-20 characters long, start with a letter, and contain only letters, numbers, underscores, or hyphens.",
    );
  }
  if (!emailRegex.test(form.email)) {
    throw new Error("Invalid email address.");
  }

  // Verificarea server-side a emailului (checkEmail) a fost eliminată de aici.
  // API-ul de 'register' ar trebui să gestioneze eroarea de email duplicat.

  if (form.password.length < 6) {
    throw new Error("Password must be at least 6 characters long.");
  }
  if (form.password !== form.confirmPassword) {
    throw new Error("Passwords do not match.");
  }
}

const SignUp = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", // Acesta este câmpul pentru Username
    email: "",
    password: "",
    confirmPassword: "", // Acesta este câmpul pentru Confirm Password
  });

  // Gestionarea înregistrării
  const handleSignUp = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Validarea formularului
      await validateForm(form);

      // 2. Apelul API de înregistrare (doar cu câmpurile necesare)
      await register(
        form.name,
        form.email,
        form.password,
      );

      // 3. Succes
      // Alert.alert(
      //   "Account Created",
      //   "You have successfully registered. Please log in.",
      // );
      Toast.show({
        type: 'success',
        text1: 'Account Created',
        text2: "You have successfully registered. Please log in."
      })
      router.replace("/sign-in"); // Redirecționare către login

    } catch (error: any) {
      console.error("Sign Up Error:", error);
      // Alert.alert(
      //   "Registration Failed",
      //   error?.message || "Could not complete registration. Please try again.",
      // );
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: error?.message || "Could not complete registration. Please try again."
      })
    } finally {
      setIsLoading(false);
    }
  }, [form]);

  return (
    <Screen  className="justify-center" avoidKeyboard>
        <View className="w-full justify-center px-6 py-8">
          <View className="items-center mb-8">
            <Image
              source={images.logo} // Înlocuit cu logo-ul tău
              className="w-24 h-24"
              resizeMode="contain"
            />
            <Text className="text-2xl font-inter-semibold text-textPrimary dark:text-darkTextPrimary mt-4">
              Create Account
            </Text>
            <Text className="text-base font-inter-regular text-textSecondary dark:text-darkTextSecondary mt-1">
              Start tracking your steps
            </Text>
          </View>

          {/* Câmpurile formularului */}
          <InputField
            label="Username"
            placeholder="Choose a username (3-20 chars)"
            value={form.name}
            onChangeText={(value) => setForm({ ...form, name: value.trim() })}
            containerClassName="mb-4"
            autoCapitalize="none"
          />
          <InputField
            label="Email"
            placeholder="Enter your email"
            value={form.email}
            onChangeText={(value) => setForm({ ...form, email: value.trim() })}
            keyboardType="email-address"
            autoCapitalize="none"
            containerClassName="mb-4"
          />
          <InputField
            label="Password"
            placeholder="Create a password (min. 6 chars)"
            value={form.password}
            onChangeText={(value) => setForm({ ...form, password: value })}
            secureTextEntry={true}
            containerClassName="mb-4"
          />
          <InputField
            label="Confirm Password"
            placeholder="Confirm your password"
            value={form.confirmPassword}
            onChangeText={(value) =>
              setForm({ ...form, confirmPassword: value })
            }
            secureTextEntry={true}
            containerClassName="mb-6" // Mărit spațiul înainte de buton
          />

          {/* Butonul de înregistrare */}
          <CustomButton
            title="Sign Up"
            onPress={handleSignUp}
            isLoading={isLoading}
            disabled={isLoading}
            className="w-full"
          />

          {/* Link către autentificare */}
          <View className="flex-row justify-center mt-8 pt-4 border-t border-border dark:border-darkBorder">
            <Text className="text-sm font-inter-regular text-textSecondary dark:text-darkTextSecondary">
              Already have an account?{" "}
            </Text>
            <Link href="/sign-in" asChild>
              <TouchableOpacity activeOpacity={0.7}>
                <Text className="text-sm font-inter-semibold text-interactive dark:text-darkTextAccent">
                  Log In
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
    </Screen>
  );
};

export default SignUp;