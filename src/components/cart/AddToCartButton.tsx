import { useLocation, useNavigate } from "react-router";

import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import type { Product } from "../../types/Product";
import { Button } from "../ui/Button";

/* Botón "Agregar al carrito": reúne sus reglas en un solo lugar.
   Lo usan ProductCard y ProductDetailPage. */

interface AddToCartButtonProps {
    product: Product;
}

export const AddToCartButton = ({ product }: AddToCartButtonProps) => {
    const { user, isLoading: isAuthLoading } = useAuth();
    const { items, isLoading: isCartLoading, error, addToCart } = useCart();
    const navigate = useNavigate();
    const location = useLocation();

    const cartItem = items.find((item) => item.product.id === product.id);
    const quantityInCart = cartItem?.quantity ?? 0; // si no está en el carrito, 0

    const hasStock = product.stock > 0;
    const canAddMore = quantityInCart < product.stock;
    const isCartReady = !isAuthLoading && !isCartLoading && !error;

    // El texto explica por qué no se puede tocar
    let label = "Agregar al carrito";
    if (!canAddMore) label = "Ya tenés todo el stock";
    if (!hasStock) label = "Sin stock";

    const handleClick = () => {
        if (!user) {
            // from: recuerda dónde estaba, para volver después del login
            navigate("/login", { state: { from: location.pathname } });
            return;
        }

        addToCart(product);
    };

    return (
        <Button
            fullWidth
            onClick={handleClick}
            disabled={!canAddMore || !isCartReady}
            aria-label={`${label}: ${product.name}`}
        >
            {label}
        </Button>
    );
};
