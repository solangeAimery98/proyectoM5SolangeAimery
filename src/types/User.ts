export type UserRole = "customer" | "admin";

export interface User {
    uid: string; // identificador que asigna Firebase Auth
    name: string;
    email: string;
    image?: string;
    address?: string;
    role: UserRole;
}
