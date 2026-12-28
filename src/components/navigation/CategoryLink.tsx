import type { ReactNode } from "react";
import { Link } from "react-router";

import type { CategoryId } from "../../config/categories";
import { PRODUCTS_URL } from "../../config/routes";
import { useProducts } from "../../hooks/useProducts";

/* Link que muestra una categoría en el catálogo.
   Lo usan la Navbar, el carrusel y el Footer. */

interface CategoryLinkProps {
    category: CategoryId;
    className?: string;
    onSelect?: () => void;
    children: ReactNode;
}

export const CategoryLink = ({
    category,
    className,
    onSelect,
    children,
}: CategoryLinkProps) => {
    const { category: currentCategory, changeCategory } = useProducts();

    return (
        <Link
            to={PRODUCTS_URL}
            className={className}
            aria-current={currentCategory === category ? "true" : undefined}
            onClick={() => {
                changeCategory(category);
                onSelect?.();
            }}
        >
            {children}
        </Link>
    );
};
