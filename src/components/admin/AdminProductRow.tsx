import { CATEGORIES } from "../../config/categories";
import type { Product } from "../../types/Product";
import { formatPrice } from "../../utils/format";
import { Button } from "../ui/Button";
import { ButtonLink } from "../ui/ButtonLink";

import "../../styles/admin/AdminProductRow.css";

/* Un producto en la lista del panel. Solo dibuja y avisa:
   quien pide confirmación y borra es AdminProductsPage. */

interface AdminProductRowProps {
    product: Product;
    onDelete: (product: Product) => void;
}

export const AdminProductRow = ({ product, onDelete }: AdminProductRowProps) => {
    return (
        <li className="admin-product">
            <div className="admin-product__image-container">
                {product.image && (
                    <img
                        src={product.image}
                        alt="" // decorativa: el nombre está al lado
                        className="admin-product__image"
                    />
                )}
            </div>

            <div className="admin-product__info">
                <h2 className="admin-product__name">{product.name}</h2>
                <p className="admin-product__detail">
                    {CATEGORIES[product.categoryId]} ·{" "}
                    {formatPrice(product.price)} · Stock:{" "}
                    {product.stock}
                    {product.isFeatured && " · Destacado"}
                </p>
            </div>

            <div className="admin-product__actions">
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
                    onClick={() => onDelete(product)}
                    aria-label={`Eliminar ${product.name}`}
                >
                    Eliminar
                </Button>
            </div>
        </li>
    );
};
