/* Categorías de la tienda: id que se guarda en Firestore → nombre que ve el usuario.
   Para sumar una categoría alcanza con agregar una línea acá. */
export const CATEGORIES = {
    electronica: "Electrónica",
    libros: "Libros",
    ropa: "Ropa",
    hogar: "Hogar",
    belleza: "Belleza",
    accesorios: "Accesorios",
};

// El tipo se arma solo a partir de la lista: "electronica" | "libros" | "ropa" | ...
export type CategoryId = keyof typeof CATEGORIES;
