import { CATEGORIES } from "../config/categories";
import type { Product } from "../types/Product";
import { Button } from "./ui/Button";
import { ButtonLink } from "./ui/ButtonLink";
import { Card } from "./ui/Card";
import "../styles/ProductCard.css";

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  // Del id guardado ("ropa") al nombre visible ("Ropa")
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

        <h2 className="product-card__title">{product.name}</h2>

        <p className="product-card__description">{product.description}</p>

        <div className="product-card__footer">
          <span className="product-card__price">
            ${product.price.toLocaleString("es-AR")}
          </span>

          <ButtonLink
            to={`/products/${product.id}`}
            variant="secondary"
            fullWidth
            aria-label={`Ver detalle de ${product.name}`}
          >
            Ver detalle
          </ButtonLink>

          {/* Fase 3: se habilita cuando exista el carrito */}
          <Button fullWidth disabled>
            Agregar al carrito
          </Button>
        </div>
      </div>
    </Card>
  );
};
