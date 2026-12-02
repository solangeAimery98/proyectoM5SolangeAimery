import { ProductCard } from "./ProductCard";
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

            <div className="product-list__header">
                <span className="product-list__eyebrow">
                    NUESTRA COLECCIÓN
                </span>

                <h1 className="product-list__title">
                    Descubrí nuestros productos
                </h1>

                <p className="product-list__subtitle">
                    Encontrá tus próximos favoritos.
                </p>
            </div>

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