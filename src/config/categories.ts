/* Categorías de la tienda: id que se guarda en Firestore → nombre que ve el usuario.
   Para sumar una categoría alcanza con agregar una línea acá. */
export const CATEGORIES = {
    iluminacion: "Iluminación",
    mesas: "Mesas",
    estanterias: "Estanterías y bibliotecas",
    decoracion: "Decoración",
};

// El tipo se arma solo a partir de la lista: "iluminacion" | "mesas" | ...
export type CategoryId = keyof typeof CATEGORIES;

// Los ids en una lista, para recorrerlos. Object.keys devuelve string[]: aclaramos el tipo
export const CATEGORY_IDS = Object.keys(CATEGORIES) as CategoryId[];
