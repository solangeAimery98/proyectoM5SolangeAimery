import { ProductCard } from "./ProductCard";
import { PageHeader } from "./ui/PageHeader";
import { useProducts } from "../hooks/useProducts";

import "../styles/ProductList.css";

export const ProductList = () => {
    const { products, isLoading, error } = useProducts();

    if (isLoading) {
        return <p>Cargando productos...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (products.length === 0) {
        return <p>No hay productos disponibles.</p>;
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