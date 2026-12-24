/* Reglas de validación de los formularios.
   Son funciones puras: reciben datos y devuelven los errores, sin tocar la pantalla. */

export interface LoginValues {
    email: string;
    password: string;
}

export interface RegisterValues extends LoginValues {
    name: string;
    confirmPassword: string;
}

// Todo es texto porque así lo entregan los inputs; se convierte a número al guardar
export interface ProductValues {
    name: string;
    description: string;
    price: string;
    stock: string;
    categoryId: string;
}

// Un mensaje opcional por campo: si no hay mensaje, el campo es válido
type FormErrors<Values> = Partial<Record<keyof Values, string>>;

const MIN_PASSWORD_LENGTH = 6; // mínimo que exige Firebase por defecto

// Algo + @ + algo + punto + algo, sin espacios
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getEmailError = (email: string): string | undefined => {
    if (!email.trim()) return "Ingresá tu email.";
    if (!EMAIL_PATTERN.test(email.trim())) {
        return "Ingresá un email válido, por ejemplo nombre@correo.com.";
    }
};

export const validateLogin = ({
    email,
    password,
}: LoginValues): FormErrors<LoginValues> => {
    const errors: FormErrors<LoginValues> = {};

    const emailError = getEmailError(email);
    if (emailError) errors.email = emailError;

    if (!password) errors.password = "Ingresá tu contraseña.";

    return errors;
};

export const validateRegister = ({
    name,
    email,
    password,
    confirmPassword,
}: RegisterValues): FormErrors<RegisterValues> => {
    const errors: FormErrors<RegisterValues> = {};

    if (!name.trim()) errors.name = "Ingresá tu nombre.";

    const emailError = getEmailError(email);
    if (emailError) errors.email = emailError;

    if (password.length < MIN_PASSWORD_LENGTH) {
        errors.password = `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
    }

    if (!confirmPassword) {
        errors.confirmPassword = "Repetí tu contraseña.";
    } else if (confirmPassword !== password) {
        errors.confirmPassword = "Las contraseñas no coinciden.";
    }

    return errors;
};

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

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB, en bytes

// La foto es opcional: sin archivo no hay error
export const validateImage = (file: File | null): string | undefined => {
    if (!file) return undefined;
    if (!IMAGE_TYPES.includes(file.type)) return "La foto debe ser JPG, PNG o WebP.";
    if (file.size > MAX_IMAGE_SIZE) return "La foto no puede pesar más de 2 MB.";
};
