// @vitest-environment node
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* La función del servidor, con AWS y Firestore falsos. Corre en Node, como en Vercel */

vi.mock("@aws-sdk/client-s3");
vi.mock("@aws-sdk/s3-request-presigner");

// La función lee estas variables al cargarse: por eso la importamos después
vi.stubEnv("S3_BUCKET", "mi-bucket");
vi.stubEnv("S3_REGION", "us-east-2");
vi.stubEnv("VITE_FIREBASE_PROJECT_ID", "mi-proyecto");
const { POST } = await import("../../api/upload-url.ts");

const firestoreFetch = vi.fn<typeof fetch>();

// Un token con la forma de los de Firebase: tres partes separadas por puntos
const payload = Buffer.from(JSON.stringify({ user_id: "ana" })).toString("base64url");
const token = `cabecera.${payload}.firma`;

const callFunction = (contentType: string, authorization?: string) =>
    POST(
        new Request("http://localhost/api/upload-url", {
            method: "POST",
            headers: authorization ? { Authorization: authorization } : {},
            body: JSON.stringify({ contentType }),
        }),
    );

const mockRole = (role: string) =>
    firestoreFetch.mockResolvedValue(
        Response.json({ fields: { role: { stringValue: role } } }),
    );

beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal("fetch", firestoreFetch);
    vi.mocked(getSignedUrl).mockResolvedValue("https://s3.test/permiso");
});

describe("POST /api/upload-url", () => {
    it("sin token, responde 401", async () => {
        const response = await callFunction("image/png");

        expect(response.status).toBe(401);
        expect(getSignedUrl).not.toHaveBeenCalled();
    });

    it("si el token no tiene sentido, responde 403 sin consultar Firestore", async () => {
        const response = await callFunction("image/png", "Bearer cualquier-cosa");

        expect(response.status).toBe(403);
        expect(firestoreFetch).not.toHaveBeenCalled();
    });

    it("si Firestore rechaza el token, responde 403", async () => {
        firestoreFetch.mockResolvedValue(new Response(null, { status: 401 }));

        const response = await callFunction("image/png", `Bearer ${token}`);

        expect(response.status).toBe(403);
        expect(getSignedUrl).not.toHaveBeenCalled();
    });

    it("a un cliente, le responde 403", async () => {
        mockRole("customer");

        const response = await callFunction("image/png", `Bearer ${token}`);

        expect(response.status).toBe(403);
        expect(getSignedUrl).not.toHaveBeenCalled();
    });

    // toString existe en todos los objetos de JavaScript: no debe pasar por un formato
    it.each(["application/pdf", "toString"])("rechaza el formato %s", async (contentType) => {
        mockRole("admin");

        const response = await callFunction(contentType, `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(getSignedUrl).not.toHaveBeenCalled();
    });

    it("a un admin, le da el permiso por 60 segundos y la dirección de la foto", async () => {
        mockRole("admin");

        const response = await callFunction("image/png", `Bearer ${token}`);
        const { uploadUrl, imageUrl } = (await response.json()) as Record<string, string>;

        expect(response.status).toBe(200);
        expect(uploadUrl).toBe("https://s3.test/permiso");
        expect(imageUrl).toMatch(
            /^https:\/\/mi-bucket\.s3\.us-east-2\.amazonaws\.com\/products\/[\w-]+\.png$/,
        );
        expect(getSignedUrl).toHaveBeenCalledWith(
            expect.anything(),
            expect.anything(),
            expect.objectContaining({ expiresIn: 60 }),
        );
        // Consultó la ficha de la persona del token, mostrando ese token
        expect(firestoreFetch).toHaveBeenCalledWith(
            expect.stringMatching(/mi-proyecto.*\/users\/ana$/),
            { headers: { Authorization: `Bearer ${token}` } },
        );
    });
});
