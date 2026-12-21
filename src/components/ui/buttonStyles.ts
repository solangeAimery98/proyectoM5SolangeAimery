/* Tipos y clases compartidas entre Button y ButtonLink.
   Están en un archivo .ts aparte para no duplicar la lógica en los dos componentes
   (y porque los archivos de componentes solo deben exportar componentes). */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export type ButtonSize = "sm" | "md" | "lg";

interface ButtonClassNameOptions {
    variant: ButtonVariant;
    size: ButtonSize;
    fullWidth: boolean;
    className?: string;
}

/* Arma el string de clases CSS según las opciones elegidas.
   Ejemplo: { variant: "primary", size: "md", fullWidth: true }
   → "button button--primary button--md button--full" */
export const getButtonClassName = ({
    variant,
    size,
    fullWidth,
    className,
}: ButtonClassNameOptions): string => {
    return [
        "button",
        `button--${variant}`,
        `button--${size}`,
        fullWidth ? "button--full" : "",
        className ?? "",
    ]
        .filter(Boolean) // saca los strings vacíos
        .join(" ");
};
