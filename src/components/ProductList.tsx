import { useState } from "react";

import { ProductCard } from "./ProductCard";
import { ProductFilters } from "./ProductFilters";
import { Button } from "./ui/Button";
import { PageHeader } from "./ui/PageHeader";
import { Spinner } from "./ui/Spinner";
import { ErrorMessage } from "./ui/ErrorMessage";
import { EmptyState } from "./ui/EmptyState";
import { useDebounce } from "../hooks/useDebounce";
import { useProducts } from "../hooks/useProducts";

import "../styles/ProductList.css";

export const ProductList = () => {
    const { products, isLoading, error, refetch, category, changeCategory } =
        useProducts();

    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search);

    // La categoría la filtra Firestore; el nombre se busca entre los productos recibidos
    const visibleProducts = products.filter((product) =>
        product.name.toLowerCase().includes(debouncedSearch.trim().toLowerCase()),
    );

    const isReady = !isLoading && !error;
    const hasFilters = category !== null || debouncedSearch !== "";

    const clearFilters = () => {
        setSearch("");
        changeCategory(null);
    };

    return (
        <section className="product-list">

            <PageHeader
                eyebrow="Nuestra colección"
                title="Descubrí nuestros productos"
                subtitle="Encontrá tus próximos favoritos."
                align="center"
            />

            <ProductFilters
                search={search}
                onSearchChange={setSearch}
                category={category}
                onCategoryChange={changeCategory}
            />

            {/* Se muestra uno solo: cargando, error, vacío o con datos */}
            {isLoading && <Spinner label="Cargando productos..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar los productos"
                    message={error}
                    onRetry={refetch}
                />
            )}

            {isReady && visibleProducts.length === 0 && hasFilters && (
                <EmptyState
                    title="No encontramos productos"
                    message="Probá con otro nombre u otra categoría."
                    action={<Button onClick={clearFilters}>Limpiar filtros</Button>}
                />
            )}

            {isReady && visibleProducts.length === 0 && !hasFilters && (
                <EmptyState
                    title="No hay productos disponibles"
                    message="Volvé a visitarnos pronto: estamos sumando novedades."
                />
            )}

            {isReady && visibleProducts.length > 0 && (
                <div className="product-list__grid">
                    {visibleProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            )}

        </section>
    );
};
