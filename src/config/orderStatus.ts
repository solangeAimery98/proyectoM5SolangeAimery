import type { OrderStatus } from "../types/Order";

/* Estados de una orden: valor que se guarda en Firestore → texto que ve el usuario.
   Record obliga a que estén los cuatro. */
export const ORDER_STATUS: Record<OrderStatus, string> = {
    pending: "Pendiente",
    processing: "En preparación",
    completed: "Completada",
    cancelled: "Cancelada",
};
