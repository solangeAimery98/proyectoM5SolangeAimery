export type OrderStatus =
    | "pending"
    | "processing"
    | "completed"
    | "cancelled";

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

export interface Order {
    id: string;
    userId: string;
    userEmail?: string; // las primeras órdenes se crearon sin este dato
    items: OrderItem[];
    total: number;
    status: OrderStatus;
    createdAt: Date;
    updatedAt: Date;
}
