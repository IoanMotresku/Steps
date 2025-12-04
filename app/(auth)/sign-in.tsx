// app/(auth)/sign-in.tsx
import React, { useCallback, useState, useEffect } from "react";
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
import { login } from "@/scripts/auth";
import { useUserStore } from "@/store/userStore";
import Screen from "@/components/layout/Screen"

// --- Importuri pentru Google Auth ---
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { AUTH } from "@/config/firebaseConfig";
import {createUserProfile, getUserProfile} from "@/services/userService";
import Toast from "react-native-toast-message";
import {makeRedirectUri} from "expo-auth-session"; // Asigură-te că ai exportat 'auth' din firebaseConfig

WebBrowser.maybeCompleteAuthSession();

const SignIn = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { setInitialUser, setUserProfile, dailyStepGoal: defaultStepGoal } = useUserStore();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // --- Configurare Google Sign-In ---
  const [request, response, promptAsync] = Google.useAuthRequest({
    // webClientId: "445548453091-m82m6sioe62bpi4s0cjudmcbn97qibr8.apps.googleusercontent.com",
    // iosClientId: "445548453091-k771p37vj60me37936a2t67j383p2v5s.apps.googleusercontent.com",
    androidClientId: "445548453091-u6he3e5056b9scd7spjahilklpem990r.apps.googleusercontent.com",
    // redirectUri: makeRedirectUri({
    //   scheme: 'steps' // <-- Trebuie să fie EXACT la fel ca 'scheme' din app.json
    // }),
  });

  useEffect(() => {
    const handleGoogleResponse = async () => {
      // Ieșim devreme dacă răspunsul nu e gata
      if (!response) {
        return;
      }

      if (response.type === "success") {
        const { id_token } = response.params;
        const credential = GoogleAuthProvider.credential(id_token);

        try {
          const userCredential = await signInWithCredential(AUTH, credential);
          const firebaseUser = userCredential.user;

          if (firebaseUser) {
            const username = firebaseUser.displayName || firebaseUser.email?.split('@')[0] || "User";
            setInitialUser(firebaseUser.uid, username, firebaseUser.email, firebaseUser.photoURL);

            const profile = await getUserProfile(firebaseUser.uid);

            if (profile) {
              setUserProfile(profile);
            } else {
              await createUserProfile(firebaseUser.uid, {
                email: firebaseUser.email || '',
                username: username,
                profileImageUrl: firebaseUser.photoURL,
              });
            }
            
            router.replace("/(tabs)");
          }
        } catch (error: any) {
          console.error("Google Sign In Error:", error);
          Toast.show({
            type: 'error',
            text1: 'Google Sign-In Failed',
            text2: error.message
          });
          // Asigurăm resetarea stării de încărcare și în caz de eroare
          setIsGoogleLoading(false);
        }
        // Nu mai este nevoie de `finally` aici, deoarece fluxul de succes se încheie cu navigare
        // sau este prins în `catch`. Starea de încărcare se resetează în `catch` și în `else`.
      } else {
        // Gestionează erorile sau anularea
        if (response.type === "error") {
          Toast.show({
            type: 'error',
            text1: 'Authentication Error',
            text2: response.error?.message || "An error occurred during Google sign-in."
          });
        }
        // Resetează starea de încărcare pentru orice alt caz (eroare, anulare, etc.)
        setIsGoogleLoading(false);
      }
    };

    handleGoogleResponse();
  }, [response, setInitialUser, setUserProfile]);

  const handleGoogleSignIn = useCallback(async () => {
    setIsGoogleLoading(true);
    await promptAsync();
  }, [promptAsync]);


  // Funcția pentru gestionarea autentificării cu email/parolă
  const handleSignIn = useCallback(async () => {
    if (!form.email || !form.password) {
      // Alert.alert("Informații lipsă", `Te rog introdu ${!form.email ? "email" : "parola"}.`);
      Toast.show({
        type: 'error',
        text1: 'Informații lipsă',
        text2: `Te rog introdu ${!form.email ? "email" : "parola"}.`
      })
      return;
    }
    setIsLoading(true);
    try {
      // 1. Apelează funcția de login care returnează profilul complet
      const loginResponse = await login(form.email, form.password);

      // 2. Setează datele de bază în store
      setInitialUser(
        loginResponse.userID,
        loginResponse.username,
        loginResponse.email,
        loginResponse.profileImageUrl
      );

      // 3. Setează restul profilului (goal, istoric)
      setUserProfile(loginResponse);

      // 4. Navighează către aplicație
      router.replace("/(tabs)");

    } catch (error: any) {
      console.error("Sign In Error:", error);
      // Alert.alert(
      //   "Login Eșuat",
      //   error?.message || "A apărut o eroare. Te rog încearcă din nou.",
      // );
      Toast.show({
        type: 'error',
        text1: 'Login Eșuat',
        text2: error?.message || "A apărut o eroare. Te rog încearcă din nou."
      })
    } finally {
      setIsLoading(false);
    }
  }, [form, setInitialUser, setUserProfile]);

  return (
    <Screen className="justify-center"  avoidKeyboard>
        <View className="w-full justify-center px-6 py-8">
          <View className="items-center mb-8">
            <Image
              source={images.logo}
              className="w-24 h-24"
              resizeMode="contain"
            />
            <Text className="text-2xl font-inter-semibold text-textPrimary dark:text-darkTextPrimary mt-4">
              Welcome Back!
            </Text>
            <Text className="text-base font-inter-regular text-textSecondary dark:text-darkTextSecondary mt-1">
              Sign in to your StepCounter
            </Text>
          </View>

          <InputField
            label="Email"
            placeholder="Enter your email"
            value={form.email}
            onChangeText={(value) => setForm({ ...form, email: value.trim() })}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            containerClassName="mb-4"
          />
          <InputField
            label="Password"
            placeholder="Enter your password"
            value={form.password}
            onChangeText={(value) => setForm({ ...form, password: value })}
            secureTextEntry={true}
            autoCapitalize="none"
            autoComplete="password"
            containerClassName="mb-6"
          />

          <CustomButton
            title="Sign In"
            onPress={handleSignIn}
            isLoading={isLoading}
            disabled={isLoading || isGoogleLoading}
            className="w-full"
          />

          {/* --- Separator și Buton Google --- */}
          {/*<View className="flex-row items-center my-5">*/}
          {/*  <View className="flex-1 h-px bg-border dark:bg-darkBorder" />*/}
          {/*  <Text className="mx-4 text-textSecondary dark:text-darkTextSecondary">OR</Text>*/}
          {/*  <View className="flex-1 h-px bg-border dark:bg-darkBorder" />*/}
          {/*</View>*/}

          {/*<CustomButton*/}
          {/*  title="Continue with Google"*/}
          {/*  onPress={handleGoogleSignIn}*/}
          {/*  isLoading={isGoogleLoading}*/}
          {/*  disabled={isLoading || isGoogleLoading}*/}
          {/*  className="w-full bg-blue-500" // Poți schimba stilul*/}
          {/*  // icon={<Image source={images.googleIcon} className="w-5 h-5 mr-2" />} // Exemplu de iconiță*/}
          {/*/>*/}

          <View className="flex-row justify-center mt-8 pt-4 border-t border-border dark:border-darkBorder">
            <Text className="text-sm font-inter-regular text-textSecondary dark:text-darkTextSecondary">
              Don&#39;t have an account?{" "}
            </Text>
            <Link href="/sign-up" asChild>
              <TouchableOpacity activeOpacity={0.7}>
                <Text className="text-sm font-inter-semibold text-interactive dark:text-darkTextAccent">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
    </Screen>
  );
};

export default SignIn;