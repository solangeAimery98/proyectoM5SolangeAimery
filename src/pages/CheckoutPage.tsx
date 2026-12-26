import { useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "../components/ui/Button";
import { ButtonLink } from "../components/ui/ButtonLink";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorMessage } from "../components/ui/ErrorMessage";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { createOrder } from "../services/orders.service";
import { formatPrice } from "../utils/format";

import "../styles/Page.css";
import "../styles/CheckoutPage.css";

/* Confirmación de la compra: la ruta es /checkout (solo con sesión iniciada).
   El pago es simulado: no se cobra ni se piden datos de tarjeta. */

export const CheckoutPage = () => {
    const { user } = useAuth();
    const { items, total, isLoading, error, refetch, clearCart } = useCart();
    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const isReady = !isLoading && !error;

    const handleConfirm = async () => {
        if (!user) return; // TypeScript: la ruta ya exige sesión

        setIsSubmitting(true);
        setSubmitError("");

        try {
            const orderId = await createOrder(user, items, total);

            // Recién ahora: si la orden falla, el carrito queda como estaba
            clearCart();

            // replace: con "atrás" no se vuelve a un checkout ya terminado
            navigate(`/orders/${orderId}`, { replace: true });
        } catch (error) {
            console.error("Error al crear la orden:", error);
            setSubmitError(
                "No pudimos confirmar tu compra. Tu carrito sigue igual: volvé a intentar.",
            );
            setIsSubmitting(false);
        }
    };

    return (
        <section className="page">
            <PageHeader title="Confirmar compra" />

            {isLoading && <Spinner label="Cargando tu pedido..." />}

            {error && (
                <ErrorMessage
                    title="Hubo un problema con tu carrito"
                    message={error}
                    onRetry={refetch}
                />
            )}

            {/* !isSubmitting: al confirmar, el carrito se vacía un instante antes de cambiar de página */}
            {isReady && items.length === 0 && !isSubmitting && (
                <EmptyState
                    title="No hay nada para comprar"
                    message="Agregá productos a tu carrito para continuar."
                    action={<ButtonLink to="/">Ver productos</ButtonLink>}
                />
            )}

            {isReady && items.length > 0 && (
                <div className="checkout">
                    <ul className="checkout__list">
                        {items.map(({ product, quantity }) => (
                            <li key={product.id} className="checkout__item">
                                <span>
                                    {quantity} × {product.name}
                                </span>
                                <span>
                                    {formatPrice(product.price * quantity)}
                                </span>
                            </li>
                        ))}
                    </ul>

                    <p className="checkout__total">
                        Total: {formatPrice(total)}
                    </p>

                    <p className="page__text">
                        Es una compra simulada: no se va a realizar ningún cobro.
                    </p>

                    {submitError && (
                        <p className="checkout__error" role="alert">
                            {submitError}
                        </p>
                    )}

                    <Button fullWidth onClick={handleConfirm} isLoading={isSubmitting}>
                        Confirmar compra
                    </Button>

                    <ButtonLink to="/cart" variant="secondary" fullWidth>
                        Volver al carrito
                    </ButtonLink>
                </div>
            )}
        </section>
    );
};
