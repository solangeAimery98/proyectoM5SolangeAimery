export type UserRole = "customer" | "admin";

export interface User {
    id: number;
    name: string;
    email: string;
    image?: string;
    address?: string;
    role: UserRole;
}
