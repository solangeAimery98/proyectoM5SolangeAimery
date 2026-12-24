import { auth } from "../config/firebase";

/* Fotos de productos: se guardan en S3. El permiso para subir lo da api/upload-url.ts */

interface UploadPermission {
    uploadUrl: string; // para subir la foto: vence
    imageUrl: string; // para mostrarla: es la que se guarda en Firestore
}

// Subir una foto. Devuelve la dirección para mostrarla
export const uploadProductImage = async (file: File): Promise<string> => {
    // 1. Pedirle el permiso a nuestra función, mostrando quiénes somos
    const token = await auth.currentUser?.getIdToken();

    const permissionResponse = await fetch("/api/upload-url", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ contentType: file.type }),
    });

    // fetch no falla si responden 403 o 500: hay que mirar ok
    if (!permissionResponse.ok) throw new Error("No se obtuvo el permiso para subir");

    const { uploadUrl, imageUrl }: UploadPermission = await permissionResponse.json();

    // 2. Subir la foto directo a S3 con ese permiso
    const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
    });

    if (!uploadResponse.ok) throw new Error("S3 no aceptó la foto");

    return imageUrl;
};
