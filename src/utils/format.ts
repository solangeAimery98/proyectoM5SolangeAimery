/* Cómo se muestran los precios y las fechas en toda la tienda */

// 150000 → "$150.000"
export const formatPrice = (price: number): string =>
    `$${price.toLocaleString("es-AR")}`;

// 26 de diciembre de 2026 → "26/12/2026"
export const formatDate = (date: Date): string => date.toLocaleDateString("es-AR");
