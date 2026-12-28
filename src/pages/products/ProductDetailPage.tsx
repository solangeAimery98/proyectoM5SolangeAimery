import { useEffect, useState } from "react";
import { useParams } from "react-router";

import { AddToCartButton } from "../../components/cart/AddToCartButton";
import { ButtonLink } from "../../components/ui/ButtonLink";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { CATEGORIES } from "../../config/categories";
import { getProductById } from "../../services/products.service";
import type { Product } from "../../types/Product";
import { formatPrice } from "../../utils/format";

import "../../styles/base/Page.css";
import "../../styles/products/ProductDetailPage.css";

/* Detalle de producto: la ruta es /products/:id */

export const ProductDetailPage = () => {
    const { id } = useParams(); // el id viene de la URL

    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    useEffect(() => {
        if (!id) return; // TypeScript: id podría ser undefined

        let ignore = false; // evita guardar una respuesta que ya no corresponde

        const fetchProduct = async () => {
            try {
                const product = await getProductById(id);

                if (!ignore) setProduct(product);
            } catch (error) {
                console.error("Error al obtener el producto:", error);

                if (!ignore) setError("Revisá tu conexión a internet y volvé a intentar.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        fetchProduct();

        return () => {
            ignore = true;
        };
    }, [id, attempt]); // otro producto o un nuevo intento: se vuelve a pedir

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    const isReady = !isLoading && !error;

    return (
        <section className="page">
            {/* Se muestra una sola situación: cargando, error, no existe o producto */}
            {isLoading && <Spinner label="Cargando producto..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar el producto"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && !product && (
                <EmptyState
                    title="No encontramos este producto"
                    message="Puede que ya no esté disponible."
                    action={<ButtonLink to="/">Volver al catálogo</ButtonLink>}
                />
            )}

            {isReady && product && (
                <article className="product-detail">
                    <div className="product-detail__image-container">
                        {product.image ? (
                            <img
                                src={product.image}
                                alt={product.name}
                                className="product-detail__image"
                            />
                        ) : (
                            <span>Sin imagen</span>
                        )}
                    </div>

                    <div className="product-detail__info">
                        <PageHeader
                            eyebrow={CATEGORIES[product.categoryId]}
                            title={product.name}
                        />

                        <p className="product-detail__price">
                            {formatPrice(product.price)}
                        </p>

                        <p className="page__text">{product.description}</p>

                        <p className="page__text">
                            {product.stock > 0
                                ? `Stock disponible: ${product.stock}`
                                : "Sin stock"}
                        </p>

                        <AddToCartButton product={product} />
                    </div>
                </article>
            )}
        </section>
    );
};
