import "../../styles/ui/PageHeader.css";

/* Encabezado reutilizable de página.
   Garantiza que cada página tenga un único <h1> y un estilo de título consistente. */

type PageHeaderAlign = "left" | "center";

interface PageHeaderProps {
    title: string;
    eyebrow?: string; // etiqueta pequeña sobre el título (ej. "NUESTRA COLECCIÓN")
    subtitle?: string;
    align?: PageHeaderAlign;
}

export const PageHeader = ({
    title,
    eyebrow,
    subtitle,
    align = "left",
}: PageHeaderProps) => {
    return (
        <header className={`page-header page-header--${align}`}>
            {/* Solo se dibuja si se pasó la prop */}
            {eyebrow && <span className="page-header__eyebrow">{eyebrow}</span>}

            <h1 className="page-header__title">{title}</h1>

            {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        </header>
    );
};
