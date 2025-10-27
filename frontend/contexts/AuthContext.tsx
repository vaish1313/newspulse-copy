import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import {
  authService,
  LoginCredentials,
  RegisterCredentials,
} from "@/services/authService";

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  loginMutation: ReturnType<typeof useMutation>;
  registerMutation: ReturnType<typeof useMutation>;
}

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const router = useRouter();
  const segments = useSegments();

  const { data: storedAuth, isLoading: isCheckingAuth } = useQuery({
    queryKey: ["auth-check"],
    queryFn: async () => {
      console.log("Checking stored authentication...");
      const token = await AsyncStorage.getItem("token");
      const userJson = await AsyncStorage.getItem("user");

      if (token && userJson) {
        const user = JSON.parse(userJson);
        console.log("Found stored auth:", user.email);
        return { token, user };
      }
      console.log("No stored authentication found");
      return null;
    },
    staleTime: Infinity,
  });

  useEffect(() => {
    if (!isCheckingAuth) {
      if (storedAuth) {
        setAuthState({
          user: storedAuth.user,
          token: storedAuth.token,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        setAuthState({
          user: null,
          token: null,
          isLoading: false,
          isAuthenticated: false,
        });
      }
    }
  }, [storedAuth, isCheckingAuth]);

  useEffect(() => {
    if (authState.isLoading) return;

    const inAuthGroup = (segments as string[])[0] === "(auth)";

    if (!authState.isAuthenticated && !inAuthGroup) {
      console.log("Redirecting to auth...");
      router.replace("/(auth)/login" as never);
    } else if (authState.isAuthenticated && inAuthGroup) {
      console.log("Redirecting to home...");
      router.replace("/(app)/home" as never);
    }
  }, [authState.isAuthenticated, authState.isLoading, segments, router]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      console.log("Attempting login for:", credentials.email);
      return authService.login(credentials);
    },
    onSuccess: async (data) => {
      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("user", JSON.stringify(data.user));
      setAuthState({
        user: data.user,
        token: data.token,
        isLoading: false,
        isAuthenticated: true,
      });
      console.log("Login successful, user stored");
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterCredentials) => {
      console.log("Attempting registration for:", credentials.email);
      return authService.register(credentials);
    },
    onSuccess: async (data) => {
      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("user", JSON.stringify(data.user));
      setAuthState({
        user: data.user,
        token: data.token,
        isLoading: false,
        isAuthenticated: true,
      });
      console.log("Registration successful, user stored");
    },
    onError: (error) => {
      console.error("Registration failed:", error);
    },
  });

  const login = async (credentials: LoginCredentials) => {
    await loginMutation.mutateAsync(credentials);
  };

  const register = async (credentials: RegisterCredentials) => {
    await registerMutation.mutateAsync(credentials);
  };

  const logout = async () => {
    console.log("Logging out...");
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    setAuthState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
    console.log("Logout successful");
  };

  return {
    ...authState,
    login,
    register,
    logout,
    loginMutation,
    registerMutation,
  } as AuthState & AuthActions;
});
