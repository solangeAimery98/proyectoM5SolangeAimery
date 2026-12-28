import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { ProductForm } from "../../components/admin/ProductForm";
import { ButtonLink } from "../../components/ui/ButtonLink";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { FEATURED_LIMIT } from "../../config/products";
import { useProducts } from "../../hooks/useProducts";
import { uploadProductImage } from "../../services/images.service";
import {
    createProduct,
    getFeaturedProducts,
    getProductById,
    updateProduct,
} from "../../services/products.service";
import type { Product, ProductData } from "../../types/Product";

import "../../styles/base/Page.css";

/* Crear o editar un producto. Rutas: /admin/products/new y /admin/products/:id/edit */

export const AdminProductFormPage = () => {
    const { id } = useParams(); // en /new no hay id
    const isEditing = id !== undefined;

    const { refetch: refetchStore } = useProducts(); // actualiza el catálogo de la tienda
    const navigate = useNavigate();

    const [product, setProduct] = useState<Product | null>(null);
    const [featuredCount, setFeaturedCount] = useState(0); // cuántos destacados hay
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    useEffect(() => {
        let ignore = false;

        const fetchData = async () => {
            try {
                // Promise.all: hace los dos pedidos a la vez y espera a que lleguen ambos
                const [featured, product] = await Promise.all([
                    getFeaturedProducts(),
                    id ? getProductById(id) : null, // al crear no hay producto que pedir
                ]);

                if (ignore) return;

                setFeaturedCount(featured.length);
                setProduct(product);
            } catch (error) {
                console.error("Error al cargar el formulario:", error);

                if (!ignore) setError("Revisá tu conexión a internet y volvé a intentar.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        fetchData();

        return () => {
            ignore = true;
        };
    }, [id, attempt]);

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    // Si algo falla, el error llega a ProductForm, que muestra el mensaje
    const handleSubmit = async (formData: ProductData, imageFile: File | null) => {
        const data = { ...formData };

        // Primero la foto: si no se puede subir, no se guarda el producto.
        // Sin foto nueva no mandamos image, así al editar queda la que estaba
        if (imageFile) data.image = await uploadProductImage(imageFile);

        if (id) {
            await updateProduct(id, data);
        } else {
            await createProduct(data);
        }

        refetchStore();
        navigate("/admin/products");
    };

    const isReady = !isLoading && !error;

    // Hay lugar, o este producto ya ocupa uno (así se puede desmarcar)
    const canBeFeatured = featuredCount < FEATURED_LIMIT || Boolean(product?.isFeatured);

    return (
        <section className="page">
            <PageHeader title={isEditing ? "Editar producto" : "Nuevo producto"} />

            {isLoading && <Spinner label="Cargando formulario..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar el formulario"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && isEditing && !product && (
                <EmptyState
                    title="No encontramos este producto"
                    action={<ButtonLink to="/admin/products">Ver productos</ButtonLink>}
                />
            )}

            {/* Editar: se dibuja recién cuando llegó el producto, para arrancar con sus datos */}
            {isReady && isEditing && product && (
                <ProductForm
                    product={product}
                    canBeFeatured={canBeFeatured}
                    onSubmit={handleSubmit}
                />
            )}

            {isReady && !isEditing && (
                <ProductForm canBeFeatured={canBeFeatured} onSubmit={handleSubmit} />
            )}
        </section>
    );
};
