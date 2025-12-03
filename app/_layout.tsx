import { Stack, SplashScreen, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';

import '../global.css';
import { useAuth } from '@/hooks/useAuth';
import { useUserStore } from '@/store/userStore';


import Toast from "react-native-toast-message";
import { SafeAreaProvider } from "react-native-safe-area-context";
export const unstable_settings = {
    // Asigură-te că la prima încărcare, dacă utilizatorul este logat,
    // aplicația încearcă să randeze direct conținutul principal.
    initialRouteName: '(tabs)',
};

// Previne ascunderea automată a splash screen-ului înainte ca logica de auth să fie gata.
SplashScreen.preventAutoHideAsync();

/**
 * Layout-ul rădăcină (Root). Acesta este "gardianul" aplicației.
 * 
 * Responsabilități:
 * 1. Încarcă resursele globale (fonturi).
 * 2. Gestionează vizibilitatea Splash Screen-ului.
 * 3. Verifică starea de autentificare a utilizatorului (`isLoggedIn`).
 * 4. Redirecționează utilizatorul la fluxul corect:
 *    - (tabs) -> dacă este logat.
 *    - (auth) -> dacă nu este logat.
 */
export default function RootLayout() {
    const [fontsLoaded, error] = useFonts({
        "Jakarta-Bold": require("../assets/fonts/Jakarta/PlusJakartaSans-Bold.ttf"),
        "Jakarta-ExtraBold": require("../assets/fonts/Jakarta/PlusJakartaSans-ExtraBold.ttf"),
        "Jakarta-ExtraLight": require("../assets/fonts/Jakarta/PlusJakartaSans-ExtraLight.ttf"),
        "Jakarta-Light": require("../assets/fonts/Jakarta/PlusJakartaSans-Light.ttf"),
        "Jakarta-Medium": require("../assets/fonts/Jakarta/PlusJakartaSans-Medium.ttf"),
        "Jakarta-Regular": require("../assets/fonts/Jakarta/PlusJakartaSans-Regular.ttf"),
        "Jakarta-SemiBold": require("../assets/fonts/Jakarta/PlusJakartaSans-SemiBold.ttf"),

        "Inter-Regular": require("../assets/fonts/Inter/static/Inter_24pt-Regular.ttf"),
        "Inter-Medium": require("../assets/fonts/Inter/static/Inter_24pt-Medium.ttf"),
        "Inter-SemiBold": require("../assets/fonts/Inter/static/Inter_24pt-SemiBold.ttf"),
        "Inter-Bold": require("../assets/fonts/Inter/static/Inter_24pt-Bold.ttf"),
    });

    useEffect(() => {
        if (error) throw error;
        // Ascundem splash screen-ul doar după ce fonturile s-au încărcat.
        if (fontsLoaded) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded, error]);

    // Așteptăm ca fonturile să fie încărcate înainte de a randa orice altceva.
    if (!fontsLoaded && !error) {
        return null;
    }

    return <RootLayoutNav />;
}


function RootLayoutNav() {
    useAuth(); // <-- HOOK-UL DE AUTENTIFICARE
    const { isLoggedIn } = useUserStore();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        // Așteptăm ca router-ul să fie gata (când `segments` are conținut)
        // if (segments.length === 0) {
        //     return;
        // }

        const inAuthGroup = segments[0] === '(auth)';

        // Redirecționăm DOAR dacă utilizatorul este în grupul greșit.
        // Odată ce e în (tabs), nu îl mai forțăm nicăieri.
        if (isLoggedIn && inAuthGroup) {
            router.replace('/(tabs)');
        } else if (!isLoggedIn && !inAuthGroup) {
            router.replace('/sign-in');
        }
    }, [isLoggedIn, segments]); // Lăsăm `segments` pentru a rula la încărcarea inițială, dar logica internă e mai deșteaptă

    return (
        <SafeAreaProvider>
            <Stack>
                {/* Rutele principale ale aplicației, vizibile doar pentru useri logați */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                {/* Rutele de autentificare, gestionate de propriul lor layout */}
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            </Stack>
            <StatusBar style="auto" />
            <Toast />
        </SafeAreaProvider>
    );
}
