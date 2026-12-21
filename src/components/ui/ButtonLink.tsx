import { Link, type LinkProps } from "react-router";

import {
    getButtonClassName,
    type ButtonSize,
    type ButtonVariant,
} from "./buttonStyles";

import "../../styles/ui/Button.css";

/* Link con apariencia de botón: para NAVEGAR a otra página
   (ej. "Volver a la tienda"). Semánticamente es un enlace. */

// extends LinkProps: todas las props de Link (to, onClick, aria-*...) + las nuestras
interface ButtonLinkProps extends LinkProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
}

export const ButtonLink = ({
    variant = "primary",
    size = "md",
    fullWidth = false,
    className,
    children,
    ...rest // incluye "to"
}: ButtonLinkProps) => {
    return (
        <Link
            className={getButtonClassName({ variant, size, fullWidth, className })}
            {...rest}
        >
            {children}
        </Link>
    );
};
