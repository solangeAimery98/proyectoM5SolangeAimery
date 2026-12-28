import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProductForm } from "../../src/components/admin/ProductForm";
import { getProducts } from "../../src/services/products.service";
import { mochila } from "../helpers/data";
import { renderWithProviders } from "../helpers/renderWithProviders";

vi.mock("../../src/services/products.service");

const onSubmit = vi.fn();
const photo = new File(["foto"], "taza.png", { type: "image/png" });

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getProducts).mockResolvedValue([]);
    URL.createObjectURL = () => "blob:foto"; // jsdom no la trae
});

// applyAccept false: permite elegir cualquier archivo, para probar nuestra validación
const setup = () => userEvent.setup({ applyAccept: false });

const fillForm = async (user: ReturnType<typeof setup>) => {
    await user.type(screen.getByLabelText("Nombre"), "  Taza  ");
    await user.type(screen.getByLabelText("Descripción"), "De cerámica");
    await user.selectOptions(screen.getByLabelText("Categoría"), "iluminacion");
    await user.type(screen.getByLabelText("Precio"), "5000");
    await user.type(screen.getByLabelText("Stock"), "12");
};

describe("ProductForm", () => {
    it("vacío, muestra los errores recién al enviar y no guarda", async () => {
        const user = setup();
        renderWithProviders(<ProductForm canBeFeatured onSubmit={onSubmit} />);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Crear producto" }));

        expect(screen.getAllByRole("alert")).toHaveLength(5); // uno por campo obligatorio
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("permite marcar el producto como destacado", async () => {
        const user = setup();
        renderWithProviders(<ProductForm canBeFeatured onSubmit={onSubmit} />);

        await fillForm(user);
        await user.click(screen.getByRole("checkbox", { name: /Destacado/ }));
        await user.click(screen.getByRole("button", { name: "Crear producto" }));

        expect(onSubmit).toHaveBeenCalledWith(
            expect.objectContaining({ isFeatured: true }),
            null,
        );
    });

    it("si no quedan lugares, bloquea la casilla y explica por qué", async () => {
        const user = setup();
        renderWithProviders(<ProductForm canBeFeatured={false} onSubmit={onSubmit} />);
        const checkbox = screen.getByRole("checkbox", { name: /Destacado/ });

        await user.click(checkbox);

        expect(checkbox).not.toBeChecked();
        expect(checkbox).toHaveAccessibleDescription(/Ya hay 4 destacados/);
    });

    it("entrega los datos sin espacios de más, con precio y stock como números", async () => {
        const user = setup();
        renderWithProviders(<ProductForm canBeFeatured onSubmit={onSubmit} />);

        await fillForm(user);
        await user.click(screen.getByRole("button", { name: "Crear producto" }));

        expect(onSubmit).toHaveBeenCalledWith(
            {
                name: "Taza",
                description: "De cerámica",
                categoryId: "iluminacion",
                price: 5000,
                stock: 12,
                isFeatured: false,
            },
            null, // no eligió foto
        );
    });

    it("al editar, arranca con los datos del producto", () => {
        renderWithProviders(<ProductForm product={mochila} canBeFeatured onSubmit={onSubmit} />);

        expect(screen.getByLabelText("Nombre")).toHaveValue("Mochila");
        expect(screen.getByLabelText("Precio")).toHaveValue(50000);
        expect(screen.getByLabelText("Categoría")).toHaveValue("decoracion");
        expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeInTheDocument();
    });

    it("con una foto válida, la muestra y la entrega", async () => {
        const user = setup();
        renderWithProviders(<ProductForm product={mochila} canBeFeatured onSubmit={onSubmit} />);

        await user.upload(screen.getByLabelText("Foto (opcional)"), photo);
        expect(screen.getByAltText("Vista previa de la foto")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

        expect(onSubmit).toHaveBeenCalledWith(expect.anything(), photo);
    });

    it("rechaza un archivo que no es una foto", async () => {
        const user = setup();
        const pdf = new File(["texto"], "lista.pdf", { type: "application/pdf" });
        renderWithProviders(<ProductForm product={mochila} canBeFeatured onSubmit={onSubmit} />);

        await user.upload(screen.getByLabelText("Foto (opcional)"), pdf);
        await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

        expect(screen.getByRole("alert")).toHaveTextContent("JPG, PNG o WebP");
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("si falla el guardado, avisa y conserva lo escrito", async () => {
        const user = setup();
        onSubmit.mockRejectedValue(new Error("Sin conexión"));
        renderWithProviders(<ProductForm canBeFeatured onSubmit={onSubmit} />);

        await fillForm(user);
        await user.click(screen.getByRole("button", { name: "Crear producto" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "No pudimos guardar el producto",
        );
        expect(screen.getByLabelText("Precio")).toHaveValue(5000);
        expect(screen.getByRole("button", { name: "Crear producto" })).toBeEnabled();
    });
});
