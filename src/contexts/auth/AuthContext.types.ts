import type { RegisterData } from "../../services/auth.service";
import type { User } from "../../types/User";

export interface AuthContextType {
    user: User | null; // null: nadie inició sesión (o todavía no se sabe, ver isLoading)
    isLoading: boolean; // true hasta que Firebase responde si había una sesión guardada
    error: string; // mensaje si no se pudo leer la ficha del usuario
    register: (data: RegisterData) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
}
