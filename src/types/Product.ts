export type categoryId = "electronica" | "libros" | "ropa" | "hogar" | "belleza";

export interface Product {
    id: string;
    name: string;
    price: number;
    image?: string;
    category: string;
    description: string;
    stock: number;

    categoryId: categoryId;
    createdAt?: Date;
    updatedAt?: Date;
}