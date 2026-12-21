import type { ReactNode } from "react";

import "../../styles/ui/Card.css";

/* Caja reutilizable: borde, esquinas redondeadas y fondo.
   No sabe qué tiene adentro: el contenido llega por children. */

type CardElement = "div" | "article" | "section";

interface CardProps {
    children: ReactNode;
    as?: CardElement; // etiqueta HTML que se dibuja
    interactive?: boolean; // se eleva al pasar el mouse
    className?: string;
}

export const Card = ({
    children,
    as: Element = "div", // se renombra con mayúscula: JSX trata las minúsculas como etiquetas HTML
    interactive = false,
    className,
}: CardProps) => {
    const classes = [
        "card",
        interactive ? "card--interactive" : "",
        className ?? "",
    ]
        .filter(Boolean)
        .join(" ");

    return <Element className={classes}>{children}</Element>;
};
