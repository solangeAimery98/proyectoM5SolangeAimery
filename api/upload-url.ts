import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/* Función del servidor (Vercel): POST /api/upload-url
   Le da a un admin un permiso temporal para subir una foto a S3.
   Las claves de AWS se usan solo acá: nunca llegan al navegador. */

const SECONDS_TO_UPLOAD = 60;

// Tipos de foto aceptados, con su extensión
const EXTENSIONS = new Map([
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
]);

// La parte que nos interesa de la ficha: así la devuelve Firestore por internet
interface UserDoc {
    fields?: { role?: { stringValue?: string } };
}

const { S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;

const s3 = new S3Client({
    region: S3_REGION,
    credentials: {
        accessKeyId: S3_ACCESS_KEY_ID ?? "",
        secretAccessKey: S3_SECRET_ACCESS_KEY ?? "",
    },
    // Sin esto, el permiso incluiría un control calculado sobre un archivo vacío
    requestChecksumCalculation: "WHEN_REQUIRED",
});

// El token tiene tres partes separadas por puntos: la del medio trae el uid
const getUid = (token: string): string | null => {
    try {
        const payload = Buffer.from(token.split(".")[1], "base64url").toString();
        return JSON.parse(payload).user_id ?? null;
    } catch {
        return null; // no es un token
    }
};

// Pedimos la ficha con el token de la persona. Firestore comprueba que el token
// sea auténtico y aplica nuestras reglas: si es falso, no devuelve nada
const isAdmin = async (token: string): Promise<boolean> => {
    const uid = getUid(token);
    if (!uid) return false;

    const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
    const response = await fetch(
        `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${encodeURIComponent(uid)}`,
        { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!response.ok) return false;

    const userDoc = (await response.json()) as UserDoc;
    return userDoc.fields?.role?.stringValue === "admin";
};

export const POST = async (request: Request): Promise<Response> => {
    // 1. ¿Quién es?
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");
    if (!token) {
        return Response.json({ error: "Falta iniciar sesión" }, { status: 401 });
    }

    // 2. ¿Tiene permiso?
    if (!(await isAdmin(token))) {
        return Response.json({ error: "Solo un admin puede subir fotos" }, { status: 403 });
    }

    // 3. ¿Es una foto?
    const { contentType } = (await request.json()) as { contentType: string };
    const extension = EXTENSIONS.get(contentType);
    if (!extension) {
        return Response.json({ error: "Formato de foto no aceptado" }, { status: 400 });
    }

    // 4. Firmar el permiso. El nombre es único, así una foto nunca pisa a otra
    const key = `products/${crypto.randomUUID()}.${extension}`;
    const uploadUrl = await getSignedUrl(
        s3,
        new PutObjectCommand({ Bucket: S3_BUCKET, Key: key, ContentType: contentType }),
        {
            expiresIn: SECONDS_TO_UPLOAD,
            signableHeaders: new Set(["content-type"]), // el formato no se puede cambiar
        },
    );

    return Response.json({
        uploadUrl, // para subir la foto
        imageUrl: `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}`, // para mostrarla
    });
};
