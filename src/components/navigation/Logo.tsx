import { useTheme } from "../../hooks/useTheme";

/* Logo de la tienda. Cada modo tiene su archivo, para que contraste con el fondo.
   El tamaño lo decide quien lo usa, con className. */

interface LogoProps {
    className: string;
}

export const Logo = ({ className }: LogoProps) => {
    const { theme } = useTheme();

    return (
        <img
            src={theme === "dark" ? "/logo/logo-rosa.webp" : "/logo/logo-bordo.webp"}
            alt="Morada"
            className={className}
            width={600}
            height={172}
        />
    );
};
