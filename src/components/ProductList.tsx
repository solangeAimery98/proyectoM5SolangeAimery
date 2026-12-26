import { CATEGORIES } from "../config/categories";
import { ProductCard } from "./ProductCard";
import { Button } from "./ui/Button";
import { PageHeader } from "./ui/PageHeader";
import { Spinner } from "./ui/Spinner";
import { ErrorMessage } from "./ui/ErrorMessage";
import { EmptyState } from "./ui/EmptyState";
import { useDebounce } from "../hooks/useDebounce";
import { useProducts } from "../hooks/useProducts";

import "../styles/ProductList.css";

export const ProductList = () => {
    const { products, isLoading, error, refetch, category, changeCategory, search } =
        useProducts();

    // Espera a que se deje de escribir en el buscador de la Navbar
    const debouncedSearch = useDebounce(search);

    // La categoría la filtra Firestore; el nombre se busca entre los productos recibidos
    const visibleProducts = products.filter((product) =>
        product.name.toLowerCase().includes(debouncedSearch.trim().toLowerCase()),
    );

    const isReady = !isLoading && !error;
    const hasFilters = category !== null || debouncedSearch !== "";

    // El título cuenta qué se está viendo
    let title = "Todos los productos";
    if (category) title = CATEGORIES[category];
    if (debouncedSearch) title = `Resultados para "${debouncedSearch}"`;

    // Sin categoría, y con la búsqueda vacía
    const clearFilters = () => changeCategory(null);

    return (
        <section id="productos" className="product-list">
            <PageHeader title={title} align="center" />

            {isReady && visibleProducts.length > 0 && hasFilters && (
                <div className="product-list__clear">
                    <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Ver todos los productos
                    </Button>
                </div>
            )}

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
                    action={<Button onClick={clearFilters}>Ver todos los productos</Button>}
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
