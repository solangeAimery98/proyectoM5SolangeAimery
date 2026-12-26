import type { CategoryId } from "../config/categories";

export interface Product {
    id: string;
    name: string;
    price: number;
    image?: string;
    description: string;
    stock: number;
    isFeatured?: boolean; // aparece en "Nuestros favoritos"

    categoryId: CategoryId;
    createdAt?: Date;
    updatedAt?: Date;
}

// Los datos que se guardan de un producto. La foto es opcional
export type ProductData = Pick<
    Product,
    "name" | "description" | "price" | "stock" | "categoryId" | "image" | "isFeatured"
>;
