import type { FormErrors } from "../../types/FormErrors";

/* Validación del formulario de producto.
   Es una función pura: recibe datos y devuelve los errores, sin tocar la pantalla. */

// Todo es texto porque así lo entregan los inputs; se convierte a número al guardar
export interface ProductValues {
    name: string;
    description: string;
    price: string;
    stock: string;
    categoryId: string;
}

export const validateProduct = ({
    name,
    description,
    price,
    stock,
    categoryId,
}: ProductValues): FormErrors<ProductValues> => {
    const errors: FormErrors<ProductValues> = {};

    if (!name.trim()) errors.name = "Ingresá el nombre.";
    if (!description.trim()) errors.description = "Ingresá la descripción.";

    // Primero se mira si está vacío, porque Number("") da 0
    if (!price.trim()) {
        errors.price = "Ingresá el precio.";
    } else if (!(Number(price) > 0)) {
        errors.price = "El precio debe ser un número mayor que 0.";
    }

    if (!stock.trim()) {
        errors.stock = "Ingresá el stock. Si no hay unidades, escribí 0.";
    } else if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
        errors.stock = "El stock debe ser un número entero, 0 o más.";
    }

    if (!categoryId) errors.categoryId = "Elegí una categoría.";

    return errors;
};
