import { useState, type ChangeEvent, type SubmitEvent } from "react";

import { CATEGORIES, type CategoryId } from "../config/categories";
import type { Product, ProductData } from "../types/Product";
import { FEATURED_LIMIT } from "../services/products.service";
import { IMAGE_TYPES, validateImage, validateProduct } from "../utils/validators";
import { Button } from "./ui/Button";
import { ButtonLink } from "./ui/ButtonLink";
import { FormField } from "./ui/FormField";

import "../styles/ProductForm.css";

/* Formulario de producto: sin product crea uno nuevo; con product lo edita.
   Solo reúne y valida los datos: la página decide qué hacer con ellos. */

interface ProductFormProps {
    product?: Product;
    canBeFeatured: boolean; // false: ya están ocupados todos los lugares de destacados
    onSubmit: (data: ProductData, imageFile: File | null) => Promise<void>;
}

export const ProductForm = ({ product, canBeFeatured, onSubmit }: ProductFormProps) => {
    // Los inputs trabajan con texto: precio y stock se convierten al guardar
    const [name, setName] = useState(product?.name ?? "");
    const [description, setDescription] = useState(product?.description ?? "");
    const [price, setPrice] = useState(product ? String(product.price) : "");
    const [stock, setStock] = useState(product ? String(product.stock) : "");
    const [categoryId, setCategoryId] = useState<string>(product?.categoryId ?? "");
    const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);

    const [imageFile, setImageFile] = useState<File | null>(null); // null: no eligió una foto nueva
    const [imagePreview, setImagePreview] = useState(product?.image ?? "");

    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // Los errores se calculan en cada render, pero recién se muestran después del primer envío
    const errors = validateProduct({ name, description, price, stock, categoryId });
    const visibleErrors = hasSubmitted ? errors : {};
    const imageError = validateImage(imageFile); // se muestra apenas elige el archivo
    const isValid = Object.keys(errors).length === 0 && !imageError;

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;

        setImageFile(file);
        // createObjectURL: una dirección temporal para ver el archivo sin subirlo
        setImagePreview(file ? URL.createObjectURL(file) : (product?.image ?? ""));
    };

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault(); // evita que el navegador recargue la página
        setHasSubmitted(true);

        if (!isValid) return;

        setIsSubmitting(true);
        setSubmitError("");

        try {
            await onSubmit(
                {
                    name: name.trim(),
                    description: description.trim(),
                    price: Number(price),
                    stock: Number(stock),
                    categoryId: categoryId as CategoryId, // ya validamos que eligió una
                    isFeatured,
                },
                imageFile,
            );
        } catch (error) {
            console.error("Error al guardar el producto:", error);
            setSubmitError("No pudimos guardar el producto. Volvé a intentar.");
            setIsSubmitting(false);
        }
    };

    return (
        // noValidate: apaga los mensajes del navegador para mostrar los nuestros
        <form className="product-form" onSubmit={handleSubmit} noValidate>
            <FormField
                id="name"
                label="Nombre"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                error={visibleErrors.name}
            />

            <div className="form-field">
                <label htmlFor="description" className="form-field__label">
                    Descripción
                </label>

                <textarea
                    id="description"
                    className="form-field__input"
                    rows={4}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    aria-invalid={Boolean(visibleErrors.description)}
                    aria-describedby={
                        visibleErrors.description ? "description-error" : undefined
                    }
                />

                {visibleErrors.description && (
                    <p id="description-error" className="form-field__error" role="alert">
                        {visibleErrors.description}
                    </p>
                )}
            </div>

            <div className="form-field">
                <label htmlFor="categoryId" className="form-field__label">
                    Categoría
                </label>

                <select
                    id="categoryId"
                    className="form-field__input"
                    value={categoryId}
                    onChange={(event) => setCategoryId(event.target.value)}
                    aria-invalid={Boolean(visibleErrors.categoryId)}
                    aria-describedby={
                        visibleErrors.categoryId ? "categoryId-error" : undefined
                    }
                >
                    <option value="">Elegí una categoría</option>

                    {/* Object.entries: cada categoría como un par [id, nombre] */}
                    {Object.entries(CATEGORIES).map(([id, categoryName]) => (
                        <option key={id} value={id}>
                            {categoryName}
                        </option>
                    ))}
                </select>

                {visibleErrors.categoryId && (
                    <p id="categoryId-error" className="form-field__error" role="alert">
                        {visibleErrors.categoryId}
                    </p>
                )}
            </div>

            <FormField
                id="price"
                label="Precio"
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                error={visibleErrors.price}
            />

            <FormField
                id="stock"
                label="Stock"
                type="number"
                min="0"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                error={visibleErrors.stock}
            />

            <div>
                <label className="product-form__checkbox">
                    <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(event) => setIsFeatured(event.target.checked)}
                        disabled={!canBeFeatured}
                        aria-describedby={canBeFeatured ? undefined : "featured-hint"}
                    />
                    Destacado: mostrar en "Nuestros favoritos" (hasta {FEATURED_LIMIT})
                </label>

                {!canBeFeatured && (
                    <p id="featured-hint" className="product-form__hint">
                        Ya hay {FEATURED_LIMIT} destacados. Para sumar este, primero
                        desmarcá otro.
                    </p>
                )}
            </div>

            <FormField
                id="image"
                label="Foto (opcional)"
                type="file"
                accept={IMAGE_TYPES.join(",")}
                onChange={handleImageChange}
                error={imageError}
            />

            {imagePreview && !imageError && (
                <img
                    className="product-form__preview"
                    src={imagePreview}
                    alt="Vista previa de la foto"
                />
            )}

            {submitError && (
                <p className="form-field__error" role="alert">
                    {submitError}
                </p>
            )}

            <div className="product-form__actions">
                <Button type="submit" isLoading={isSubmitting}>
                    {product ? "Guardar cambios" : "Crear producto"}
                </Button>

                <ButtonLink to="/admin/products" variant="secondary">
                    Cancelar
                </ButtonLink>
            </div>
        </form>
    );
};
