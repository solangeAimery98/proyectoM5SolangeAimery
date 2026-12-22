import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { auth } from "../../config/firebase";
import * as authService from "../../services/auth.service";
import { getUserProfile } from "../../services/users.service";
import type { User } from "../../types/User";
import { AuthContext } from "./AuthContext";
import type { AuthContextType } from "./AuthContext.types";

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Firebase avisa al abrir la app, al iniciar sesión y al cerrarla
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setError(""); // borra el aviso anterior

            if (!firebaseUser) {
                setUser(null);
                setIsLoading(false);
                return;
            }

            try {
                // Solo lee la ficha: la crean las funciones de registro y login
                const profile = await getUserProfile(firebaseUser.uid);

                // Si mientras leíamos se cerró la sesión, este resultado ya no sirve
                const isStillCurrent = auth.currentUser?.uid === firebaseUser.uid;

                if (profile && isStillCurrent) setUser(profile);
            } catch (error) {
                console.error("No se pudo leer la ficha del usuario:", error);
                setError(
                    "No pudimos cargar tu cuenta. Revisá tu conexión y recargá la página.",
                );
            } finally {
                setIsLoading(false);
            }
        });

        return unsubscribe; // limpieza: dejar de escuchar
    }, []);

    // useMemo: el objeto solo se crea de nuevo si cambian user, isLoading o error
    const value = useMemo<AuthContextType>(
        () => ({
            user,
            isLoading,
            error,
            // Si algo falla, el error llega al formulario, que muestra el mensaje
            register: async (data) => {
                setUser(await authService.registerWithEmail(data));
            },
            login: async (email, password) => {
                setUser(await authService.loginWithEmail(email, password));
            },
            loginWithGoogle: async () => {
                setUser(await authService.loginWithGoogle());
            },
            // No usa setUser: onAuthStateChanged avisa que la sesión se cerró
            logout: authService.logout,
        }),
        [user, isLoading, error],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
