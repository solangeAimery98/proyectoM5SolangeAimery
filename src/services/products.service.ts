import {
    addDoc,
    collection,
    deleteDoc,
    getDocs,
    doc,
    getDoc,
    serverTimestamp,
    updateDoc,
    query,
    where,
    orderBy,
    limit,
    type DocumentSnapshot,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { FEATURED_LIMIT } from "../config/products";
import type { Product, ProductData } from "../types/Product";

// Convertir un documento de Firestore en un Product (lo usan todas las consultas)
const mapProduct = (snapshot: DocumentSnapshot): Product => {
    const data = snapshot.data(); //extrae todos los datos del documento

    return {
        id: snapshot.id, //le agrego el id por que no esta dentro de data
        ...data,
        createdAt: data?.createdAt?.toDate(), //Firestore guarda fechas como Timestamp
        updatedAt: data?.updatedAt?.toDate(),
    } as Product;
};

// Obtener todos los productos
export const getProducts = async (): Promise<Product[]> => {
    // Sin internet, getDocs no falla: devuelve una lista vacía. Por eso lanzamos el error nosotros
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    const snapshot = await getDocs(collection(db, "products"));

    return snapshot.docs.map(mapProduct);
};

// Obtener un producto por ID
export const getProductById = async (id: string): Promise<Product | null> => {
    const snapshot = await getDoc(doc(db, "products", id));

    if (!snapshot.exists()) return null; //si no existe el producto retorna null

    return mapProduct(snapshot);
};

// Obtener productos por categoría ordenados por precio
export const getProductsByCategory = async (
    categoryId: Product["categoryId"],
): Promise<Product[]> => {
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    const q = query(
        collection(db, "products"), //referencia a la coleccion
        where("categoryId", "==", categoryId), //condicion
        orderBy("price", "asc"), //ordenamiento
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(mapProduct);
};

// Obtener los favoritos de la portada: los que el admin marcó como destacados
export const getFeaturedProducts = async (): Promise<Product[]> => {
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    const q = query(
        collection(db, "products"),
        where("isFeatured", "==", true),
        limit(FEATURED_LIMIT), //no trae más documentos de los que se muestran
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map(mapProduct);
};

/* Solo admin: las reglas de Firestore rechazan a cualquier otro usuario.
   Sin internet estas funciones quedan esperando, por eso lanzamos el error nosotros. */

// Crear un producto
export const createProduct = async (data: ProductData): Promise<void> => {
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    await addDoc(collection(db, "products"), {
        ...data,
        createdAt: serverTimestamp(), // fecha del servidor, no de la compu del usuario
        updatedAt: serverTimestamp(),
    });
};

// Editar un producto: cambia solo estos datos y conserva el resto (por ejemplo, la foto)
export const updateProduct = async (id: string, data: ProductData): Promise<void> => {
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    await updateDoc(doc(db, "products", id), {
        ...data,
        updatedAt: serverTimestamp(),
    });
};

// Borrar un producto
export const deleteProduct = async (id: string): Promise<void> => {
    if (!navigator.onLine) throw new Error("Sin conexión a internet");

    await deleteDoc(doc(db, "products", id));
};
