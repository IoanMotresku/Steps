import React from 'react';
import { Stack, router } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { useEffect } from 'react';

/**
 * Layout pentru grupul de autentificare (auth).
 * 
 * 1. Ascunde header-ul pentru ecranele din acest grup.
 * 2. Verifică dacă utilizatorul este deja logat.
 * 3. Dacă este logat, îl redirecționează automat către ecranul principal.
 *    Astfel, un utilizator logat nu poate accesa paginile de Sign In / Sign Up.
 */
const AuthLayout = () => {
  const { isLoggedIn } = useUserStore();

  useEffect(() => {
    // Dacă utilizatorul este logat, îl trimitem la ecranul principal.
    if (isLoggedIn) {
      router.replace('/(tabs)');
    }
  }, [isLoggedIn]);

  return (
    <Stack>
      <Stack.Screen name="sign-in" options={{ headerShown: false }} />
      <Stack.Screen name="sign-up" options={{ headerShown: false }} />
    </Stack>
  );
};

export default AuthLayout;
