import { useEffect, useState } from "react";

import { getFeaturedProducts } from "../../services/products.service";
import type { Product } from "../../types/Product";
import { ProductCard } from "../products/ProductCard";
import { Spinner } from "../ui/Spinner";

import "../../styles/home/FeaturedProducts.css";

/* "Nuestros favoritos": los productos que el admin marcó como destacados.
   Si no hay, o si fallan, la sección no aparece: el catálogo de abajo ya avisa los errores. */

export const FeaturedProducts = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let ignore = false;

        const fetchFeatured = async () => {
            try {
                const products = await getFeaturedProducts();

                if (!ignore) setProducts(products);
            } catch (error) {
                console.error("Error al obtener los favoritos:", error);
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        fetchFeatured();

        return () => {
            ignore = true;
        };
    }, []);

    if (!isLoading && products.length === 0) return null;

    return (
        <section className="featured">
            <h2 className="section-title">Nuestros favoritos</h2>

            {isLoading ? (
                <div className="featured__loading">
                    <Spinner label="Cargando favoritos..." />
                </div>
            ) : (
                <ul className="featured__list">
                    {products.map((product) => (
                        <li key={product.id} className="featured__item">
                            <ProductCard product={product} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
};
