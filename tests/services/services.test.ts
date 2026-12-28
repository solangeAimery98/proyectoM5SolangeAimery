import { addDoc, getDoc, getDocs, limit, setDoc, updateDoc, where } from "firebase/firestore";
import type { User as FirebaseUser } from "firebase/auth";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getCart, saveCart } from "../../src/services/cart.service";
import { uploadProductImage } from "../../src/services/images.service";
import { createOrder } from "../../src/services/orders.service";
import {
    getFeaturedProducts,
    getProductById,
    updateProduct,
} from "../../src/services/products.service";
import { ensureUserProfile, getUserProfile } from "../../src/services/users.service";
import { ana, mochila } from "../helpers/data";

/* Las reglas que viven en los servicios, con Firestore falso */

vi.mock("firebase/firestore");

// Hace de documento de Firestore (null: no existe)
const mockDocument = (id: string, data: object | null) =>
    vi.mocked(getDoc).mockResolvedValueOnce({
        id,
        exists: () => data !== null,
        data: () => data,
    } as unknown as Awaited<ReturnType<typeof getDoc>>);

beforeEach(() => {
    vi.resetAllMocks();
});

describe("carrito", () => {
    it("guarda solo el id y la cantidad", async () => {
        await saveCart("ana", [{ product: mochila, quantity: 2 }]);

        expect(vi.mocked(setDoc).mock.calls[0][1]).toEqual({
            items: [{ productId: "mochila", quantity: 2 }],
        });
    });

    it("al leer, ajusta la cantidad al stock y saca lo que ya no se puede comprar", async () => {
        mockDocument("ana", {
            items: [
                { productId: "mochila", quantity: 10 },
                { productId: "agotado", quantity: 1 },
                { productId: "borrado", quantity: 1 },
            ],
        });
        mockDocument("mochila", { ...mochila, stock: 3 });
        mockDocument("agotado", { ...mochila, stock: 0 });
        mockDocument("borrado", null);

        const cart = await getCart("ana");

        expect(cart).toHaveLength(1);
        expect(cart[0].product.id).toBe("mochila");
        expect(cart[0].quantity).toBe(3);
    });

    it("si nunca guardó un carrito, está vacío", async () => {
        mockDocument("ana", null);

        expect(await getCart("ana")).toEqual([]);
    });
});

describe("órdenes", () => {
    it("copia nombre y precio, y empieza pendiente", async () => {
        vi.mocked(addDoc).mockResolvedValue({ id: "orden-1" } as Awaited<
            ReturnType<typeof addDoc>
        >);

        const id = await createOrder(ana, [{ product: mochila, quantity: 2 }], 100000);

        expect(id).toBe("orden-1");
        expect(vi.mocked(addDoc).mock.calls[0][1]).toMatchObject({
            userId: "ana",
            userEmail: "ana@mail.com",
            items: [{ productId: "mochila", name: "Mochila", price: 50000, quantity: 2 }],
            total: 100000,
            status: "pending",
        });
    });

    it("sin internet, falla en vez de quedar esperando", async () => {
        vi.spyOn(navigator, "onLine", "get").mockReturnValueOnce(false);

        await expect(createOrder(ana, [], 0)).rejects.toThrow("Sin conexión");
        expect(addDoc).not.toHaveBeenCalled();
    });
});

describe("productos", () => {
    it("devuelve null si el producto no existe", async () => {
        mockDocument("x", null);

        expect(await getProductById("x")).toBeNull();
    });

    it("pide solo los destacados, y no más de cuatro", async () => {
        vi.mocked(getDocs).mockResolvedValue({
            docs: [{ id: "mochila", data: () => mochila }],
        } as unknown as Awaited<ReturnType<typeof getDocs>>);

        const products = await getFeaturedProducts();

        expect(products[0].id).toBe("mochila");
        expect(where).toHaveBeenCalledWith("isFeatured", "==", true);
        expect(limit).toHaveBeenCalledWith(4);
    });

    it("al editar, cambia solo los datos que recibe", async () => {
        const data = {
            name: "Mochila",
            description: "Nueva",
            price: 60000,
            stock: 3,
            categoryId: "decoracion",
        } as const;

        await updateProduct("mochila", data);

        const savedData = vi.mocked(updateDoc).mock.calls[0][1];
        expect(savedData).toMatchObject(data);
        expect(savedData).not.toHaveProperty("image"); // así conserva la foto
    });
});

describe("usuarios", () => {
    const firebaseUser = {
        uid: "ana",
        displayName: "Ana",
        email: "ana@mail.com",
        photoURL: null,
    } as FirebaseUser;

    it("crea la ficha siempre como customer", async () => {
        mockDocument("ana", null);

        const profile = await ensureUserProfile(firebaseUser);

        expect(profile.role).toBe("customer");
        expect(vi.mocked(setDoc).mock.calls[0][1]).toMatchObject({ role: "customer" });
    });

    it("si la ficha existe no la toca: un admin sigue siendo admin", async () => {
        mockDocument("ana", { ...ana, role: "admin" });

        const profile = await ensureUserProfile(firebaseUser);

        expect(profile.role).toBe("admin");
        expect(setDoc).not.toHaveBeenCalled();
    });

    it("ante un rol desconocido, es customer", async () => {
        mockDocument("ana", { ...ana, role: "superadmin" });

        expect((await getUserProfile("ana"))?.role).toBe("customer");
    });
});

describe("fotos", () => {
    const photo = new File(["foto"], "taza.png", { type: "image/png" });
    const mockFetch = vi.fn<typeof fetch>();

    beforeEach(() => {
        vi.stubGlobal("fetch", mockFetch);
    });

    it("pide el permiso, sube la foto a S3 y devuelve su dirección", async () => {
        mockFetch
            .mockResolvedValueOnce(
                Response.json({ uploadUrl: "https://s3.test/subir", imageUrl: "https://s3.test/foto.png" }),
            )
            .mockResolvedValueOnce(new Response());

        expect(await uploadProductImage(photo)).toBe("https://s3.test/foto.png");
        expect(mockFetch).toHaveBeenLastCalledWith(
            "https://s3.test/subir",
            expect.objectContaining({ method: "PUT", body: photo }),
        );
    });

    it("sin permiso, falla y no sube nada", async () => {
        mockFetch.mockResolvedValueOnce(new Response(null, { status: 403 }));

        await expect(uploadProductImage(photo)).rejects.toThrow("permiso");
        expect(mockFetch).toHaveBeenCalledOnce();
    });

    it("si S3 rechaza la foto, falla", async () => {
        mockFetch
            .mockResolvedValueOnce(Response.json({ uploadUrl: "https://s3.test/subir", imageUrl: "x" }))
            .mockResolvedValueOnce(new Response(null, { status: 403 }));

        await expect(uploadProductImage(photo)).rejects.toThrow("S3");
    });
});
