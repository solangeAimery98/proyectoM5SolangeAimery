import type { User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { db } from "../config/firebase";
import type { User } from "../types/User";

/* Fichas de usuario en Firestore: users/{uid} */

// Buscar la ficha de un usuario (null si no existe)
export const getUserProfile = async (uid: string): Promise<User | null> => {
    const snapshot = await getDoc(doc(db, "users", uid));

    if (!snapshot.exists()) return null;

    const data = snapshot.data();

    return {
        uid: snapshot.id,
        name: data.name,
        email: data.email,
        image: data.image,
        address: data.address,
        // Solo es admin si la ficha lo dice exactamente; ante cualquier duda, customer
        role: data.role === "admin" ? "admin" : "customer",
    };
};

// Devolver la ficha del usuario y crearla solo si todavía no existe
export const ensureUserProfile = async (
    firebaseUser: FirebaseUser,
): Promise<User> => {
    const existingProfile = await getUserProfile(firebaseUser.uid);

    // Si ya existe no se toca: así un admin no vuelve a ser customer
    if (existingProfile) return existingProfile;

    const newProfile: User = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName ?? "",
        email: firebaseUser.email ?? "",
        role: "customer",
        // Firestore no acepta undefined: image se agrega solo si hay foto
        ...(firebaseUser.photoURL && { image: firebaseUser.photoURL }),
    };

    // El uid no se guarda adentro porque ya es el id del documento
    const { uid, ...profileData } = newProfile;

    await setDoc(doc(db, "users", uid), {
        ...profileData,
        createdAt: serverTimestamp(), // fecha del servidor, no de la compu del usuario
    });

    return newProfile;
};
