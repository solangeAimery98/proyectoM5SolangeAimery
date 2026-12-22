import type { CategoryId } from "../config/categories";

export interface Product {
    id: string;
    name: string;
    price: number;
    image?: string;
    description: string;
    stock: number;

    categoryId: CategoryId;
    createdAt?: Date;
    updatedAt?: Date;
}