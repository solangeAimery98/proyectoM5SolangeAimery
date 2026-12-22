import { ProductCard } from "./ProductCard";
import { PageHeader } from "./ui/PageHeader";
import { Spinner } from "./ui/Spinner";
import { ErrorMessage } from "./ui/ErrorMessage";
import { EmptyState } from "./ui/EmptyState";
import { useProducts } from "../hooks/useProducts";

import "../styles/ProductList.css";

export const ProductList = () => {
    const { products, isLoading, error, refetch } = useProducts();

    // Los estados se revisan en orden: cargando → error → vacío → con datos

    if (isLoading) {
        return <Spinner label="Cargando productos..." />;
    }

    if (error) {
        return (
            <ErrorMessage
                title="No pudimos cargar los productos"
                message={error}
                onRetry={refetch}
            />
        );
    }

    if (products.length === 0) {
        return (
            <EmptyState
                title="No hay productos disponibles"
                message="Volvé a visitarnos pronto: estamos sumando novedades."
            />
        );
    }

    return (
        <section className="product-list">

            <PageHeader
                eyebrow="Nuestra colección"
                title="Descubrí nuestros productos"
                subtitle="Encontrá tus próximos favoritos."
                align="center"
            />

            <div className="product-list__grid">
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                    />
                ))}
            </div>

        </section>
    );
};
