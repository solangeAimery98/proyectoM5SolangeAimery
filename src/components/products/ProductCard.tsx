import { CATEGORIES } from "../../config/categories";
import type { Product } from "../../types/Product";
import { formatPrice } from "../../utils/format";
import { AddToCartButton } from "../cart/AddToCartButton";
import { ButtonLink } from "../ui/ButtonLink";
import { Card } from "../ui/Card";
import "../../styles/products/ProductCard.css";

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  // Del id guardado ("mesas") al nombre visible ("Mesas")
  const categoryName = CATEGORIES[product.categoryId];

  return (
    <Card as="article" interactive className="product-card">
      {/* Imagen del producto */}
      <div className="product-card__image-container">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="product-card__image"
          />
        ) : (
          <div className="product-card__image-placeholder">
            <span>{categoryName}</span>
          </div>
        )}
      </div>

      {/* Información del producto */}
      <div className="product-card__content">
        <span className="product-card__category">{categoryName}</span>

        <h3 className="product-card__title">{product.name}</h3>

        <p className="product-card__description">{product.description}</p>

        <div className="product-card__footer">
          <span className="product-card__price">
            {formatPrice(product.price)}
          </span>

          <ButtonLink
            to={`/products/${product.id}`}
            variant="secondary"
            fullWidth
            aria-label={`Ver detalle de ${product.name}`}
          >
            Ver detalle
          </ButtonLink>

          <AddToCartButton product={product} />
        </div>
      </div>
    </Card>
  );
};
