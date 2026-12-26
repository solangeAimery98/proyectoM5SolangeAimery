import { useEffect, useState } from "react";

import { Button } from "../../components/ui/Button";
import { ButtonLink } from "../../components/ui/ButtonLink";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { CATEGORIES } from "../../config/categories";
import { useProducts } from "../../hooks/useProducts";
import { deleteProduct, getProducts } from "../../services/products.service";
import type { Product } from "../../types/Product";
import { formatPrice } from "../../utils/format";

import "../../styles/Page.css";
import "../../styles/AdminProductsPage.css";

/* Gestión de productos: la ruta es /admin/products */

export const AdminProductsPage = () => {
    // Actualiza el catálogo de la tienda después de un cambio
    const { refetch: refetchStore } = useProducts();

    // Lista propia: la del catálogo puede estar filtrada por categoría
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0); // número de intento

    // null: ventana cerrada. Con un producto: ventana abierta para borrar ese
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    useEffect(() => {
        let ignore = false;

        const fetchProducts = async () => {
            try {
                const products = await getProducts();

                if (!ignore) setProducts(products);
            } catch (error) {
                console.error("Error al obtener los productos:", error);

                if (!ignore) setError("Revisá tu conexión a internet y volvé a intentar.");
            } finally {
                if (!ignore) setIsLoading(false);
            }
        };

        fetchProducts();

        return () => {
            ignore = true;
        };
    }, [attempt]);

    const handleRetry = () => {
        setIsLoading(true);
        setError("");
        setAttempt((currentAttempt) => currentAttempt + 1);
    };

    const closeDialog = () => {
        setProductToDelete(null);
        setDeleteError("");
    };

    const handleDelete = async () => {
        if (!productToDelete) return;

        setIsDeleting(true);
        setDeleteError("");

        try {
            await deleteProduct(productToDelete.id);

            // Lo sacamos de la lista sin volver a pedir todo
            setProducts((currentProducts) =>
                currentProducts.filter((product) => product.id !== productToDelete.id),
            );
            refetchStore();
            closeDialog();
        } catch (error) {
            console.error("Error al borrar el producto:", error);
            setDeleteError("No pudimos eliminar el producto. Volvé a intentar.");
        } finally {
            setIsDeleting(false);
        }
    };

    const isReady = !isLoading && !error;

    return (
        <section className="page">
            <PageHeader title="Productos" />

            <ButtonLink to="/admin/products/new" className="admin-products__new">
                Nuevo producto
            </ButtonLink>

            {isLoading && <Spinner label="Cargando productos..." />}

            {error && (
                <ErrorMessage
                    title="No pudimos cargar los productos"
                    message={error}
                    onRetry={handleRetry}
                />
            )}

            {isReady && products.length === 0 && (
                <EmptyState
                    title="Todavía no hay productos"
                    message="Creá el primero con el botón Nuevo producto."
                />
            )}

            {isReady && products.length > 0 && (
                <ul className="admin-products__list">
                    {products.map((product) => (
                        <li key={product.id} className="admin-products__item">
                            <div className="admin-products__image-container">
                                {product.image && (
                                    <img
                                        src={product.image}
                                        alt="" // decorativa: el nombre está al lado
                                        className="admin-products__image"
                                    />
                                )}
                            </div>

                            <div className="admin-products__info">
                                <h2 className="admin-products__name">{product.name}</h2>
                                <p className="admin-products__detail">
                                    {CATEGORIES[product.categoryId]} ·{" "}
                                    {formatPrice(product.price)} · Stock:{" "}
                                    {product.stock}
                                    {product.isFeatured && " · Destacado"}
                                </p>
                            </div>

                            <div className="admin-products__actions">
                                <ButtonLink
                                    to={`/admin/products/${product.id}/edit`}
                                    variant="secondary"
                                    size="sm"
                                    aria-label={`Editar ${product.name}`}
                                >
                                    Editar
                                </ButtonLink>

                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => setProductToDelete(product)}
                                    aria-label={`Eliminar ${product.name}`}
                                >
                                    Eliminar
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {productToDelete && (
                <ConfirmDialog
                    title={`¿Eliminar "${productToDelete.name}"?`}
                    message="Esta acción no se puede deshacer."
                    confirmLabel="Eliminar"
                    isLoading={isDeleting}
                    error={deleteError}
                    onConfirm={handleDelete}
                    onCancel={closeDialog}
                />
            )}
        </section>
    );
};
