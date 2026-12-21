import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
} from "firebase/auth";

import { auth } from "../config/firebase";
import type { User } from "../types/User";
import { ensureUserProfile } from "./users.service";

/* Autenticación con Firebase Auth.
   Si algo falla, el error se propaga: lo maneja quien llama a la función. */

export interface RegisterData {
    name: string;
    email: string;
    password: string;
}

// Crear la cuenta y su ficha
export const registerWithEmail = async ({
    name,
    email,
    password,
}: RegisterData): Promise<User> => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);

    // Firebase crea la cuenta sin nombre: se agrega después
    await updateProfile(user, { displayName: name });

    return ensureUserProfile(user);
};

// Iniciar sesión con email y contraseña
export const loginWithEmail = async (
    email: string,
    password: string,
): Promise<User> => {
    const { user } = await signInWithEmailAndPassword(auth, email, password);

    // Si el registro se cortó antes de crear la ficha, se crea acá
    return ensureUserProfile(user);
};

// Entrar con Google (sirve para registrarse y para iniciar sesión)
export const loginWithGoogle = async (): Promise<User> => {
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider());

    return ensureUserProfile(user);
};

// Cerrar sesión
export const logout = async (): Promise<void> => {
    await signOut(auth);
};
