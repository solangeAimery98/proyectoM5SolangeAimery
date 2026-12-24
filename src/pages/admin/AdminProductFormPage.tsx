import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { ProductForm } from "../../components/ProductForm";
import { ButtonLink } from "../../components/ui/ButtonLink";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { useProducts } from "../../hooks/useProducts";
import { uploadProductImage } from "../../services/images.service";
import {
    createProduct,
    getProductById,
    updateProduct,
} from "../../services/products.service";
import type { Product, ProductData } from "../../types/Product";

import "../../styles/Page.css";

/* Crear o editar un producto. Rutas: /admin/products/new y /admin/products/:id/edit */

export const AdminProductFormPage = () => {
    const { id } = useParams(); // en /new no hay id
    const isEditing = id !== undefined;

    const { refetch: refetchStore } = useProducts(); // actualiza el catálogo de la tienda
    const navigate = useNavigate();

    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(isEditing); // al crear no hay nada que cargar
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    useEffect(() => {
        if (!id) return; // producto nuevo: no hay nada que pedir

        let ignore = false;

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

    return (
        <section className="page">
            <PageHeader title={isEditing ? "Editar producto" : "Nuevo producto"} />

            {isLoading && <Spinner label="Cargando producto..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar el producto"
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
                <ProductForm product={product} onSubmit={handleSubmit} />
            )}

            {!isEditing && <ProductForm onSubmit={handleSubmit} />}
        </section>
    );
};
