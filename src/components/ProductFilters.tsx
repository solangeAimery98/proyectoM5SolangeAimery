import { CATEGORIES, type CategoryId } from "../config/categories";
import { Button } from "./ui/Button";
import { FormField } from "./ui/FormField";

import "../styles/ProductFilters.css";

/* Buscador y botones de categoría. Solo muestra y avisa: el estado lo maneja ProductList. */

interface ProductFiltersProps {
    search: string;
    onSearchChange: (search: string) => void;
    category: CategoryId | null; // null: todas
    onCategoryChange: (category: CategoryId | null) => void;
}

// Object.keys devuelve string[]: aclaramos que son ids de categorías
const categoryIds = Object.keys(CATEGORIES) as CategoryId[];

export const ProductFilters = ({
    search,
    onSearchChange,
    category,
    onCategoryChange,
}: ProductFiltersProps) => {
    return (
        <div className="product-filters">
            <FormField
                id="search"
                label="Buscar por nombre"
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
            />

            <div className="product-filters__categories">
                <Button
                    size="sm"
                    variant={category === null ? "primary" : "secondary"}
                    aria-pressed={category === null}
                    onClick={() => onCategoryChange(null)}
                >
                    Todas
                </Button>

                {categoryIds.map((id) => (
                    <Button
                        key={id}
                        size="sm"
                        variant={category === id ? "primary" : "secondary"}
                        aria-pressed={category === id}
                        onClick={() => onCategoryChange(id)}
                    >
                        {CATEGORIES[id]}
                    </Button>
                ))}
            </div>
        </div>
    );
};
