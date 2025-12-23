import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile } from "../types";
import { authService } from "../services/auth.service";
import { Alert } from "react-native";

interface AuthContextType {
  signIn: (data: any) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (data: any) => Promise<void>;
  refreshUserData: () => Promise<void>; // [NEW] Function to reload user data
  userToken: string | null;
  isLoading: boolean;
  user: UserProfile | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  // Helper to fetch profile
  const fetchProfile = async () => {
    try {
      const userData = await authService.getProfile();
      setUser(userData);
    } catch (error) {
      console.log("Failed to load user profile");
      // If unauthorized, maybe clear token? For now, just log.
    }
  };

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = await authService.getToken();
        if (token) {
          setUserToken(token);
          // Manually call service here to avoid circular dep, or use our helper
          try {
            const userData = await authService.getProfile();
            setUser(userData);
          } catch (e) {
            await authService.logout();
            setUserToken(null);
            setUser(null);
          }
        }
      } catch (e) {
        console.error("Auth bootstrap failed", e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const signIn = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await authService.login(data);
      setUserToken(response.token);
      setUser(response.user);
    } catch (error: any) {
      console.error(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (data: any) => {
    setIsLoading(true);
    try {
      const response = await authService.register(data);
      setUserToken(response.token);
      setUser(response.user);
    } catch (error: any) {
      console.error(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUserToken(null);
      setUser(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // [NEW] Exposed function to force a profile refresh
  const refreshUserData = async () => {
    if (userToken) {
      await fetchProfile();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userToken,
        isLoading,
        signIn,
        signOut,
        signUp,
        refreshUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
