import { CartItemRow } from "../../components/cart/CartItemRow";
import { ButtonLink } from "../../components/ui/ButtonLink";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorMessage } from "../../components/ui/ErrorMessage";
import { PageHeader } from "../../components/ui/PageHeader";
import { Spinner } from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/format";

import "../../styles/base/Page.css";
import "../../styles/cart/CartPage.css";

/* Carrito de compras: la ruta es /cart */

export const CartPage = () => {
    const { user, isLoading: isAuthLoading } = useAuth();
    const { items, total, isLoading: isCartLoading, error, refetch } = useCart();

    const isLoading = isAuthLoading || isCartLoading;
    const isReady = user !== null && !isLoading && !error;

    return (
        <section className="page">
            <PageHeader title="Tu carrito" />

            {/* Se muestra una sola situación: cargando, sin sesión, error, vacío o con productos */}
            {isLoading && <Spinner label="Cargando carrito..." />}

            {!isLoading && !user && (
                <EmptyState
                    title="Iniciá sesión para ver tu carrito"
                    action={
                        // from: para volver al carrito después del login
                        <ButtonLink to="/login" state={{ from: "/cart" }}>
                            Iniciar sesión
                        </ButtonLink>
                    }
                />
            )}

            {error && (
                <ErrorMessage
                    title="Hubo un problema con tu carrito"
                    message={error}
                    onRetry={refetch}
                />
            )}

            {isReady && items.length === 0 && (
                <EmptyState
                    title="Tu carrito está vacío"
                    message="Agregá productos y los vas a ver acá."
                    action={<ButtonLink to="/">Ver productos</ButtonLink>}
                />
            )}

            {isReady && items.length > 0 && (
                <>
                    <ul className="cart-page__list">
                        {items.map((item) => (
                            <CartItemRow key={item.product.id} item={item} />
                        ))}
                    </ul>

                    <p className="cart-page__total">
                        Total: {formatPrice(total)}
                    </p>

                    <ButtonLink to="/checkout" className="cart-page__checkout">
                        Finalizar compra
                    </ButtonLink>
                </>
            )}
        </section>
    );
};
