import type { ComponentPropsWithoutRef, ReactNode } from "react";

import {
    getButtonClassName,
    type ButtonSize,
    type ButtonVariant,
} from "./buttonStyles";

import "../../styles/ui/Button.css";

/* Botón reutilizable: para ACCIONES en la misma página (agregar, enviar, eliminar).
   Para navegar a otra página se usa ButtonLink. */

// extends: todas las props de un <button> nativo (onClick, type, disabled, aria-*...) + las nuestras
interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    isLoading?: boolean;
    children: ReactNode;
}

export const Button = ({
    variant = "primary",
    size = "md",
    fullWidth = false,
    isLoading = false,
    type = "button", // por defecto NO envía formularios; para enviar hay que pasar type="submit"
    disabled,
    className,
    children,
    ...rest // el resto de las props nativas (onClick, aria-label...) pasan tal cual
}: ButtonProps) => {
    return (
        <button
            type={type}
            className={getButtonClassName({ variant, size, fullWidth, className })}
            // Mientras carga se deshabilita: evita doble clic (ej. crear dos órdenes)
            disabled={disabled || isLoading}
            aria-busy={isLoading}
            {...rest}
        >
            {isLoading && <span className="button__spinner" aria-hidden="true" />}
            {children}
        </button>
    );
};
