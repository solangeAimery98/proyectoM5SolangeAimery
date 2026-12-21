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
