/* Validación de la foto de un producto: formato y peso */

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB, en bytes

// La foto es opcional: sin archivo no hay error
export const validateImage = (file: File | null): string | undefined => {
    if (!file) return undefined;
    if (!IMAGE_TYPES.includes(file.type)) return "La foto debe ser JPG, PNG o WebP.";
    if (file.size > MAX_IMAGE_SIZE) return "La foto no puede pesar más de 2 MB.";
};
