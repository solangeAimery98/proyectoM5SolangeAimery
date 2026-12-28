import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import { getCart, saveCart } from "../../src/services/cart.service";
import { uploadProductImage } from "../../src/services/images.service";
import {
    createProduct,
    deleteProduct,
    getFeaturedProducts,
    getProductById,
    getProducts,
    updateProduct,
} from "../../src/services/products.service";
import { admin, mochila, zapatillas } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

/* Integración: el CRUD de productos del panel, con la App completa */

vi.mock("../../src/services/cart.service");
vi.mock("../../src/services/images.service");
vi.mock("../../src/services/products.service");

const photo = new File(["foto"], "taza.png", { type: "image/png" });

const renderAdmin = (path: string) => renderWithProviders(<App />, { user: admin, path });

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});

    URL.createObjectURL = () => "blob:foto"; // jsdom no trae esta función del navegador

    vi.mocked(getProducts).mockResolvedValue([mochila, zapatillas]);
    vi.mocked(getFeaturedProducts).mockResolvedValue([]);
    vi.mocked(getCart).mockResolvedValue([]);
    vi.mocked(saveCart).mockResolvedValue();
});

const fillNewProduct = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(await screen.findByLabelText("Nombre"), "Taza");
    await user.type(screen.getByLabelText("Descripción"), "De cerámica");
    await user.selectOptions(screen.getByLabelText("Categoría"), "iluminacion");
    await user.type(screen.getByLabelText("Precio"), "5000");
    await user.type(screen.getByLabelText("Stock"), "12");
    await user.upload(screen.getByLabelText("Foto (opcional)"), photo);
    await user.click(screen.getByRole("button", { name: "Crear producto" }));
};

describe("crear y editar", () => {
    it("sube la foto, crea el producto con su dirección y vuelve a la lista", async () => {
        vi.mocked(uploadProductImage).mockResolvedValue("https://s3.test/taza.png");
        renderAdmin("/admin/products/new");

        await fillNewProduct(userEvent.setup());

        expect(await screen.findByRole("heading", { name: "Productos" })).toBeInTheDocument();
        expect(uploadProductImage).toHaveBeenCalledWith(photo);
        expect(createProduct).toHaveBeenCalledWith(
            expect.objectContaining({ name: "Taza", image: "https://s3.test/taza.png" }),
        );
    });

    it("si no se puede subir la foto, no crea el producto", async () => {
        vi.mocked(uploadProductImage).mockRejectedValue(new Error("S3 no aceptó la foto"));
        renderAdmin("/admin/products/new");

        await fillNewProduct(userEvent.setup());

        expect(await screen.findByRole("alert")).toBeInTheDocument();
        expect(createProduct).not.toHaveBeenCalled();
    });

    it("al editar sin cambiar la foto, no la toca", async () => {
        const user = userEvent.setup();
        vi.mocked(getProductById).mockResolvedValue(mochila);
        renderAdmin("/admin/products/mochila/edit");

        const price = await screen.findByLabelText("Precio");
        await user.clear(price);
        await user.type(price, "60000");
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

        await screen.findByRole("heading", { name: "Productos" });
        const [id, data] = vi.mocked(updateProduct).mock.calls[0];
        expect(id).toBe("mochila");
        expect(data.price).toBe(60000);
        expect(data).not.toHaveProperty("image");
        expect(uploadProductImage).not.toHaveBeenCalled();
    });
});

describe("límite de destacados", () => {
    const fourFeatured = ["1", "2", "3", "4"].map((id) => ({
        ...mochila,
        id,
        isFeatured: true,
    }));

    beforeEach(() => {
        vi.mocked(getFeaturedProducts).mockResolvedValue(fourFeatured);
    });

    it("con cuatro ocupados, no deja destacar un producto nuevo", async () => {
        renderAdmin("/admin/products/new");

        expect(await screen.findByRole("checkbox", { name: /Destacado/ })).toBeDisabled();
    });

    it("con tres ocupados, todavía deja destacar otro", async () => {
        vi.mocked(getFeaturedProducts).mockResolvedValue(fourFeatured.slice(1));
        renderAdmin("/admin/products/new");

        expect(await screen.findByRole("checkbox", { name: /Destacado/ })).toBeEnabled();
    });

    it("con cuatro ocupados, uno que ya es destacado se puede desmarcar", async () => {
        const user = userEvent.setup();
        vi.mocked(getProductById).mockResolvedValue(fourFeatured[0]);
        renderAdmin("/admin/products/1/edit");

        await user.click(await screen.findByRole("checkbox", { name: /Destacado/ }));
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

        expect(updateProduct).toHaveBeenCalledWith(
            "1",
            expect.objectContaining({ isFeatured: false }),
        );
    });
});

describe("eliminar", () => {
    // Toca "Eliminar" en la mochila y devuelve la ventana de confirmación
    const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
        await user.click(await screen.findByRole("button", { name: "Eliminar Mochila" }));
        return within(screen.getByRole("dialog"));
    };

    it("si cancela, no borra nada", async () => {
        const user = userEvent.setup();
        renderAdmin("/admin/products");

        const dialog = await openDialog(user);
        await user.click(dialog.getByRole("button", { name: "Cancelar" }));

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(deleteProduct).not.toHaveBeenCalled();
    });

    it("si confirma, lo borra y lo saca de la lista", async () => {
        const user = userEvent.setup();
        renderAdmin("/admin/products");

        const dialog = await openDialog(user);
        await user.click(dialog.getByRole("button", { name: "Eliminar" }));

        await waitFor(() =>
            expect(screen.queryByRole("heading", { name: "Mochila" })).not.toBeInTheDocument(),
        );
        expect(deleteProduct).toHaveBeenCalledWith("mochila");
        expect(screen.getByRole("heading", { name: "Zapatillas" })).toBeInTheDocument();
    });

    it("si falla, avisa y el producto sigue en la lista", async () => {
        const user = userEvent.setup();
        vi.mocked(deleteProduct).mockRejectedValue(new Error("Sin conexión"));
        renderAdmin("/admin/products");

        const dialog = await openDialog(user);
        await user.click(dialog.getByRole("button", { name: "Eliminar" }));

        expect(await dialog.findByRole("alert")).toHaveTextContent("No pudimos eliminar");
        expect(screen.getByText("Mochila")).toBeInTheDocument();
    });
});
